/* Checks that each recorded price is still printed on the provider's pricing page. Never edits a price. */
const ENTITIES = { "&amp;": "&", "&#36;": "$", "&dollar;": "$", "&nbsp;": " ", "&#x24;": "$" };

export const normalize = (html) =>
	String(html)
		.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ")
		.replace(/<[^>]+>/g, " ")
		.replace(/&amp;|&#36;|&dollar;|&nbsp;|&#x24;/g, (e) => ENTITIES[e])
		.replace(/\s+/g, " ")
		.replace(/\$( ?\$)+/g, "$");

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Spaces between characters are ignored, but "$0.05" must not match "$0.0504". */
export const found = (text, value) => {
	const chars = [...value.replace(/ /g, "")].map(escape).join(" ?");
	return new RegExp(chars + (/\d$/.test(value) ? "(?!\\d)" : "")).test(text);
};

export const checkProvider = async (p, fetcher = fetch) => {
	const result = { id: p.id, checkedAt: new Date().toISOString() };
	try {
		const res = await fetcher(p.pricingUrl, {
			headers: { "user-agent": "sandbox-price-check/1.0", accept: "text/html" },
			signal: AbortSignal.timeout(8000),
		});
		if (!res.ok) return { ...result, status: "unreachable", detail: `HTTP ${res.status}` };
		const text = normalize(await res.text());
		const missing = [p.pricing?.sourceQuote, ...p.watch].filter((v) => v && !found(text, v));
		return missing.length ? { ...result, status: "changed", missing } : { ...result, status: "confirmed" };
	} catch (e) {
		return { ...result, status: "unreachable", detail: e.name === "TimeoutError" ? "timed out" : "fetch failed" };
	}
};

const TTL = 60 * 60 * 1000;
const MIN_REFRESH = 5 * 60 * 1000; // a refetch can not hit provider sites more often than this
let cache = null;
let running = null;

export const checkAll = async (providers, { refresh = false } = {}) => {
	const age = cache ? Date.now() - Date.parse(cache.checkedAt) : Infinity;
	if (age < (refresh ? MIN_REFRESH : TTL)) return cache;
	running ||= Promise.all(providers.map((p) => checkProvider(p)))
		.then((results) => {
			const count = (s) => results.filter((r) => r.status === s).length;
			cache = {
				checkedAt: new Date().toISOString(),
				summary: { total: results.length, confirmed: count("confirmed"), changed: count("changed"), unreachable: count("unreachable") },
				providers: results,
			};
			return cache;
		})
		.finally(() => {
			running = null;
		});
	return running;
};
