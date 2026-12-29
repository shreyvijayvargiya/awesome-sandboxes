/* Cost maths. Plain code, no model calls. */
export const HOURS_ALWAYS_ON = 730;

export const hourlyPrice = (rate, vcpu, gib) => {
	if (rate.type === "resources") return vcpu * rate.vcpuHour + gib * rate.gibHour;
	if (rate.type === "unit") return rate.unitHour * Math.max(vcpu / rate.vcpu, Math.ceil(gib / rate.gib));
	// Fixed size price: smaller boxes still pay it, larger ones scale with the bigger resource.
	return rate.hour * Math.max(1, vcpu / rate.vcpu, gib / rate.gib);
};

export const estimate = (p, { agents, hours, days, vcpu, ram, alwaysOn }) => {
	const billed = alwaysOn && p.billing !== "active" ? HOURS_ALWAYS_ON : hours * days;
	const hourly = hourlyPrice(p.rate, vcpu, ram);
	return { id: p.id, name: p.name, hourly: round(hourly), monthly: round(hourly * billed * agents) };
};

const round = (n) => Math.round(n * 10000) / 10000;
