/* Cost maths. Plain code, no model calls. */
export const HOURS_ALWAYS_ON = 730;

/** Money totals are rounded to cents, hourly prices to 4 places. */
export const money = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
export const hourly = (n) => Math.round((n + Number.EPSILON) * 10000) / 10000;

export const hourlyPrice = (rate, vcpu, gib) => {
	if (rate.type === "resources") return vcpu * rate.vcpuHour + gib * rate.gibHour;
	if (rate.type === "unit") return rate.unitHour * Math.max(vcpu / rate.vcpu, Math.ceil(gib / rate.gib));
	// Fixed size price: smaller boxes still pay it, larger ones scale with the bigger resource.
	return rate.hour * Math.max(1, vcpu / rate.vcpu, gib / rate.gib);
};

export const estimate = (p, { agents, hours, days, vcpu, ram, alwaysOn }) => {
	const billed = alwaysOn && p.billing !== "active time" ? HOURS_ALWAYS_ON : hours * days;
	const perHour = hourlyPrice(p.rate, vcpu, ram);
	return {
		id: p.id,
		name: p.name,
		hourly: hourly(perHour),
		monthly: money(perHour * billed * agents),
		billing: p.billing,
		comparable: p.comparable,
		note: p.notes || null,
		priceSource: p.priceSource ?? null,
	};
};

export const rank = (providers, workload, { comparableOnly = false } = {}) =>
	providers
		.filter((p) => !comparableOnly || p.comparable)
		.map((p) => estimate(p, workload))
		.sort((a, b) => a.monthly - b.monthly || a.id.localeCompare(b.id));
