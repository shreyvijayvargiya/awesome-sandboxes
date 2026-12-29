/* Filtering, sorting and keyset pagination shared by REST and MCP. */
import { InputError } from "./inputs.js";

const NO_PRICE = 1e12; // sorts after every real price
export const SORTS = {
	price: (p) => p.hourly2vcpu4gb ?? NO_PRICE,
	name: (p) => p.name.toLowerCase(),
	recordedAt: (p) => -Date.parse(p.recordedAt), // newest first
};

const compare = (a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0);

const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const decode = (cursor, scope) => {
	try {
		const [s, key, id] = JSON.parse(Buffer.from(cursor, "base64url").toString("utf8"));
		if (s === scope && typeof id === "string") return [key, id];
	} catch {
		/* reported below */
	}
	throw new InputError("Invalid cursor. Use the nextCursor from the same query, or leave it out.");
};

/**
 * One page in a stable order. The cursor holds the last row's sort key and id, so rows added or removed
 * between calls never cause a row to repeat or be skipped.
 */
export const paginate = (items, { keyOf, scope, limit, cursor }) => {
	const sorted = items.map((item) => [[keyOf(item), item.id], item]).sort((a, b) => compare(a[0], b[0]));
	const after = cursor ? decode(cursor, scope) : null;
	const rest = after ? sorted.filter(([k]) => compare(k, after) > 0) : sorted;
	const page = rest.slice(0, limit);
	return { items: page.map(([, item]) => item), nextCursor: rest.length > limit ? encode([scope, ...page.at(-1)[0]]) : null, total: items.length };
};

const words = (q) => q.toLowerCase().split(/\s+/).filter(Boolean);
export const matches = (p, q) => {
	const text = `${p.id} ${p.name} ${p.description} ${p.category}`.toLowerCase();
	return words(q).every((w) => text.includes(w));
};

export const filterProviders = (providers, f) =>
	providers.filter(
		(p) =>
			(!f.q || matches(p, f.q)) &&
			(!f.category || p.category === f.category) &&
			(!f.billing || p.billing === f.billing) &&
			(!f.priceSource || p.priceSource === f.priceSource) &&
			// Unknown (null) matches neither true nor false.
			["gpu", "openSource", "selfHostable", "mcpServer", "priced"].every((k) => f[k] === undefined || p[k] === f[k]) &&
			(f.freeTier === undefined || Boolean(p.freeTier) === f.freeTier) &&
			(f.maxHourly === undefined || (p.hourly2vcpu4gb !== null && p.hourly2vcpu4gb <= f.maxHourly)) &&
			(!f.region || (p.regions || []).some((r) => r.toLowerCase() === f.region.toLowerCase())) &&
			(!f.comparableOnly || p.comparable),
	);
