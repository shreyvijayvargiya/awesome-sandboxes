/* Catches quotes that are scraped fragments rather than the sentence or table cell that states one price. */
const NAV_WORDS = /\b(deploy|popular|monthly|hourly|sign ?up|log ?in|get started|start|choose|download|menu)\b/i;
// Words a complete phrase does not begin or end with.
const BAD_START = /^(and|or|but|of|on|in|to|for|with|then|the|hour|month)\b|^[^\p{L}\p{N}$€(+]/iu;
const BAD_END = /\b(and|or|of|on|in|to|for|with|the|per|a|an|at)$|[^\p{L}\p{N}).]$/iu;

export const lintQuote = (quote) => {
	const q = quote.trim();
	const flags = [];
	const words = q.toLowerCase().split(/\s+/).map((w) => w.replace(/^[^\p{L}\p{N}$€]+|[^\p{L}\p{N}]+$/gu, "")).filter(Boolean);
	const repeated = words.filter((w, i) => words.indexOf(w) !== i);
	if (repeated.length) flags.push(`repeats "${repeated[0]}"`);
	if ((q.match(/[$€]\s?\d/g) || []).length > 1) flags.push("more than one price");
	if (NAV_WORDS.test(q)) flags.push(`navigation word "${q.match(NAV_WORDS)[0]}"`);
	if (BAD_START.test(q)) flags.push("starts mid-phrase");
	if (BAD_END.test(q)) flags.push("ends mid-phrase");
	if (q.split(/\s+/).length > 15) flags.push("over 15 words");
	return flags;
};

export const PRICE_SOURCES = ["pricing_page", "docs", "product_page", "blog"];

/** Where a price was read, judged from its address. */
export const priceSourceOf = (url) => {
	const { hostname, pathname } = new URL(url);
	if (/^blogs?\./.test(hostname) || /\/blogs?\//.test(pathname)) return "blog";
	if (/^docs\./.test(hostname) || /\/docs(\/|$)/.test(pathname)) return "docs";
	return /pric|billing/i.test(pathname) ? "pricing_page" : "product_page";
};
