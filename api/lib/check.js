/* Looks for each recorded quote on its pricing page. Never edits a price. Runs in a scheduled job, never in a request. */
const ENTITIES = { "&amp;": "&", "&#36;": "$", "&dollar;": "$", "&nbsp;": " ", "&#x24;": "$", "&#x27;": "'", "&#39;": "'", "&euro;": "€", "&middot;": "·" };
export const USER_AGENT = "sandbox-prices-check/2.0 (+https://sandboxes.ihatereading.in)";

export const normalize = (html) =>
	String(html)
		.replace(/<(script|style|svg)[^>]*>[\s\S]*?<\/\1>/gi, " ")
		.replace(/<[^>]+>/g, " ")
		.replace(/&(amp|#36|dollar|nbsp|#x24|#x27|#39|euro|middot);/g, (e) => ENTITIES[e])
		.replace(/\s+/g, " ")
		.replace(/\$( ?\$)+/g, "$");

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const pattern = (value) => new RegExp([...value.replace(/\s/g, "")].map(escape).join(" ?") + (/\d$/.test(value) ? "(?!\\d)" : ""));
/** Spaces between characters are ignored, but "$0.05" must not match "$0.0504". */
export const found = (text, value) => pattern(value).test(text);

/** What the page says now, near the first price-looking text. */
const snippetOf = (text) => {
	const at = text.search(/[$€] ?\d/);
	return text.slice(Math.max(0, at - 80), Math.max(0, at - 80) + 240).trim() || null;
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** One page with an 8 s timeout and 2 retries. 4xx answers are final. */
export const fetchPage = async (url, previous = {}, { fetcher = fetch, timeout = 8000, retries = 2, backoff = 500 } = {}) => {
	const headers = { "user-agent": USER_AGENT, accept: "text/html,application/xhtml+xml", "accept-language": "en" };
	if (previous.etag) headers["if-none-match"] = previous.etag;
	if (previous.lastModified) headers["if-modified-since"] = previous.lastModified;
	for (let attempt = 0; ; attempt += 1) {
		try {
			const res = await fetcher(url, { headers, signal: AbortSignal.timeout(timeout) });
			if ((res.status >= 500 || res.status === 429) && attempt < retries) await sleep(backoff * 2 ** attempt);
			else return { status: res.status, etag: res.headers.get("etag"), lastModified: res.headers.get("last-modified"), body: res.ok ? await res.text() : "" };
		} catch (e) {
			if (attempt >= retries) return { status: null, error: e.name === "TimeoutError" ? "timed out" : "fetch failed" };
			await sleep(backoff * 2 ** attempt);
		}
	}
};

export const checkProvider = async (p, previous = {}, options = {}) => {
	const started = Date.now();
	const done = (status, extra = {}) => ({ status, checkedAt: new Date().toISOString(), httpStatus: null, durationMs: Date.now() - started, snippet: null, ...extra });
	const wanted = [p.pricing?.sourceQuote, ...(p.watch || [])].filter(Boolean);
	if (!p.pricingUrl) return { ...done("not_fetched"), checkedAt: null };
	// Only trust a 304 if the stored verdict was made for the same strings.
	const reusable = previous.wanted === wanted.join("|") && ["confirmed", "no_quote"].includes(previous.status);
	const page = await fetchPage(p.pricingUrl, reusable ? previous : {}, options);
	const meta = { httpStatus: page.status, etag: page.etag || undefined, lastModified: page.lastModified || undefined, wanted: wanted.join("|") };
	if (page.status === 304 && reusable) return done(previous.status, { ...meta, etag: previous.etag, lastModified: previous.lastModified });
	if (!page.body) return done("unreachable", { ...meta, snippet: page.error || `HTTP ${page.status}` });
	if (p.checkMode === "browser") return done("needs_browser", meta);
	if (!wanted.length) return done("no_quote", meta);
	const text = normalize(page.body);
	if (wanted.every((v) => found(text, v))) return done("confirmed", meta);
	// An almost empty page, or one with no prices at all, is drawn by JavaScript.
	if (text.length < 600 || !/[$€] ?\d/.test(text)) return done("needs_browser", meta);
	return done("changed", { ...meta, snippet: snippetOf(text) });
};

/** Runs `concurrency` checks at once, but never two on the same host. */
export const runChecks = async (providers, previous = {}, { concurrency = 10, ...options } = {}) => {
	const queue = [...providers];
	const busy = new Set();
	const results = {};
	const hostOf = (p) => (p.pricingUrl ? new URL(p.pricingUrl).host : p.id);
	const startedAt = new Date().toISOString();
	const worker = async () => {
		while (queue.length) {
			const i = queue.findIndex((p) => !busy.has(hostOf(p)));
			if (i < 0) {
				await sleep(25);
				continue;
			}
			const [p] = queue.splice(i, 1);
			const host = hostOf(p);
			busy.add(host);
			results[p.id] = await checkProvider(p, previous[p.id], options);
			busy.delete(host);
		}
	};
	await Promise.all(Array.from({ length: concurrency }, worker));
	const finishedAt = new Date().toISOString();
	return { run: { startedAt, finishedAt, durationMs: Date.parse(finishedAt) - Date.parse(startedAt), totals: totals(Object.values(results)) }, providers: results };
};

export const STATUSES = ["confirmed", "changed", "unreachable", "needs_browser", "no_quote", "not_fetched"];
export const totals = (list) => ({ total: list.length, ...Object.fromEntries(STATUSES.map((s) => [s, list.filter((r) => r.status === s).length])) });

/** Providers whose quote has just stopped appearing. The recorded price stays as it was. */
export const newChanges = (providers, before, after) =>
	providers
		.filter((p) => after[p.id]?.status === "changed" && before[p.id]?.status !== "changed")
		.map((p) => ({ id: p.id, name: p.name, detectedAt: after[p.id].checkedAt, recordedQuote: p.pricing.sourceQuote, pricingUrl: p.pricingUrl, pageNow: after[p.id].snippet }));
