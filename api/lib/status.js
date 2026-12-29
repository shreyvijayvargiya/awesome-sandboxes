/* Reads the stored check results. Nothing here fetches a provider page. */
import stored from "../data/status.json" with { type: "json" };
import { priced, providers } from "./data.js";
import { STATUSES, totals } from "./check.js";

const STALE_AFTER = 36 * 60 * 60 * 1000;

export const statusOf = (id) => stored.providers[id];

export const statusReport = (now = Date.now()) => {
	const items = providers.map((p) => {
		const r = stored.providers[p.id];
		return { id: p.id, name: p.name, status: r?.status || "not_fetched", checkedAt: r?.checkedAt ?? null, httpStatus: r?.httpStatus ?? null, durationMs: r?.durationMs ?? null, snippet: r?.snippet ?? null, priced: Boolean(p.rate), hasQuote: Boolean(p.pricing.sourceQuote) };
	});
	const lastRunAt = stored.run?.finishedAt ?? null;
	return {
		lastRunAt,
		stale: !lastRunAt || now - Date.parse(lastRunAt) > STALE_AFTER,
		run: stored.run,
		summary: { ...totals(items), quoted: items.filter((i) => i.hasQuote).length, priced: priced.length },
		providers: items,
	};
};
export { STATUSES };
