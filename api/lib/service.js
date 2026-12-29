/* The operations behind both REST and MCP. All of them read stored data only. */
import { z } from "zod";
import { byId, priced, providers, recordedAt } from "./data.js";
import { estimate } from "./estimate.js";
import { InputError, comparableOnly, cursor, filterShape, limit, oneOf, workloadShape } from "./inputs.js";
import { SORTS, filterProviders, matches, paginate } from "./query.js";
import { STATUSES, statusOf, statusReport } from "./status.js";

/** Full public record of one provider. */
export const view = ({ checkMode, watch, notes, ...p }) => ({ ...p, note: notes || null });
/** Short row for lists. */
export const row = (p) => ({ id: p.id, name: p.name, category: p.category, billing: p.billing, hourly2vcpu4gb: p.hourly2vcpu4gb, comparable: p.comparable, note: p.notes || null, website: p.website, pricingUrl: p.pricingUrl, priced: p.priced, priceSource: p.priceSource });

const known = (ids) => {
	const unknown = ids.filter((id) => !byId.has(id));
	if (unknown.length) throw new InputError(`Unknown provider id: ${unknown.join(", ")}. Use list_providers to see ids.`);
	return ids.map((id) => byId.get(id));
};
const id = z.string({ error: "id is required." }).min(1, { error: "id is required." });

export const shapes = {
	list: { limit: limit(25), cursor, ...filterShape },
	get: { id: id.describe("Provider id from list_providers.") },
	search: { q: z.string({ error: "q is required." }).min(1, { error: "q is required." }).max(100).describe("Words to find in the name, description or category."), limit: limit(10) },
	compare: { ids: z.array(id, { error: "ids must be a list of 2 to 10 provider ids." }).min(2, { error: "ids must be a list of 2 to 10 provider ids." }).max(10, { error: "ids must be a list of 2 to 10 provider ids." }).describe("2 to 10 provider ids.") },
	estimate: { ...workloadShape, providers: z.array(z.string({ error: "providers must be a list of ids." })).max(500).optional().describe("Provider ids from list_providers; all priced providers when omitted."), comparableOnly, limit: limit(10), cursor },
	status: { limit: limit(25), cursor, status: oneOf("status", STATUSES, "Only results with this status."), priced: z.boolean({ error: "priced must be true or false." }).optional().describe("Only providers with, or without, an hourly price.") },
};

export const listProviders = ({ limit: n, cursor: c, sort, ...filters }, shape = view) => {
	const page = paginate(filterProviders(providers, filters), { keyOf: SORTS[sort], scope: sort, limit: n, cursor: c });
	return { recordedAt, ...page, items: page.items.map(shape) };
};

export const getProvider = (providerId) => {
	const [p] = known([providerId]);
	const r = statusOf(p.id);
	return { ...view(p), check: { status: r?.status || "unchecked", checkedAt: r?.checkedAt ?? null, httpStatus: r?.httpStatus ?? null } };
};

export const searchProviders = ({ q, limit: n }) => {
	// Name matches first, then matches in the description or category.
	const rank = (p) => (p.name.toLowerCase().includes(q.toLowerCase()) ? 0 : 1);
	const hits = providers.filter((p) => matches(p, q)).sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
	return { items: hits.slice(0, n).map(row), total: hits.length };
};

export const compareProviders = ({ ids }) => ({ recordedAt, providers: known(ids).map((p) => view(p)) });

export const estimateCost = ({ providers: ids, comparableOnly: only, limit: n, cursor: c, ...workload }) => {
	const chosen = ids?.length ? known(ids) : priced;
	const results = chosen.filter((p) => p.rate && (!only || p.comparable)).map((p) => estimate(p, workload));
	const page = paginate(results, { keyOf: (r) => r.monthly, scope: `estimate:${Object.values(workload).join(",")}:${only}`, limit: n, cursor: c });
	// Ids that were asked for but have no public price, so their absence is not silent.
	const unpriced = ids?.length ? chosen.filter((p) => !p.rate).map((p) => p.id) : [];
	return { workload, recordedAt, results: page.items, nextCursor: page.nextCursor, total: page.total, unpriced };
};

export const priceStatus = ({ limit: n, cursor: c, status, priced: only }) => {
	const { providers: all, ...report } = statusReport();
	const chosen = all.filter((p) => (!status || p.status === status) && (only === undefined || p.priced === only));
	const page = paginate(chosen, { keyOf: (p) => p.name.toLowerCase(), scope: `status:${status || "all"}:${only ?? "any"}`, limit: n, cursor: c });
	return { ...report, ...page };
};

