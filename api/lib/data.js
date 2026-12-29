/* Reads the built dataset. Requests only ever read this; nothing is fetched here. */
import data from "../data/providers.json" with { type: "json" };
import status from "../data/status.json" with { type: "json" };
import { hourly, hourlyPrice } from "./estimate.js";

/** ECB euro reference rate used to show euro prices in USD. */
export const EUR_USD = 1.0677;

const toUsd = (rate, fx) => Object.fromEntries(Object.entries(rate).map(([k, v]) => [k, ["vcpuHour", "gibHour", "hour", "unitHour"].includes(k) ? Math.round(v * fx * 1e6) / 1e6 : v]));

const withUsd = (p) => {
	if (!p.rate) return { ...p, hourly2vcpu4gb: null, priced: false };
	const rate = p.pricing.currency === "EUR" ? toUsd(p.rate, EUR_USD) : p.rate;
	const note = p.pricing.currency === "EUR" ? [p.notes, `Converted from EUR at ${EUR_USD}.`].filter(Boolean).join(" ") : p.notes;
	return { ...p, rate, priced: true, notes: note, hourly2vcpu4gb: hourly(hourlyPrice(rate, 2, 4)) };
};

export const recordedAt = data.recordedAt;
export const providers = data.providers.map(withUsd).map((p) => ({ ...p, lastCheckedAt: status.providers[p.id]?.checkedAt ?? p.lastCheckedAt }));
export const priced = providers.filter((p) => p.rate);
export const byId = new Map(providers.map((p) => [p.id, p]));
