/* MCP tools: short markdown for reading, full data in structuredContent. */
import { z } from "zod";
import { recordedAt } from "./data.js";
import { compareProviders, estimateCost, getProvider, listProviders, priceStatus, row, searchProviders, shapes } from "./service.js";

const TEXT_ROWS = 25;
const cell = (v) => (v === null || v === undefined || v === "" ? "–" : String(v).replace(/\|/g, "/").replace(/\n/g, " "));
const table = (head, rows) => [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.map(cell).join(" | ")} |`)].join("\n");
const price = (n) => (n === null ? "contact/plan" : `$${n}`);
const yes = (v) => (v === true ? "yes" : v === false ? "no" : null);

const more = (shown, inData, total, nextCursor) =>
	[
		inData > shown ? `${shown} of ${inData} rows shown here; all of them are in structuredContent.` : "",
		nextCursor ? `More pages exist (${total} matches in total): call again with cursor "${nextCursor}".` : `${total} in total.`,
	].filter(Boolean).join(" ");

const listText = (items) => table(["Provider", "id", "$/h 2x4", "Billing", "Category", "Comparable"], items.slice(0, TEXT_ROWS).map((p) => [p.name, p.id, price(p.hourly2vcpu4gb), p.billing, p.category, yes(p.comparable)]));

const provider = z.looseObject({ id: z.string(), name: z.string(), billing: z.string().nullable(), comparable: z.boolean(), note: z.string().nullable() });
const page = { nextCursor: z.string().nullable(), total: z.number() };
const tool = (name, title, description, shape, output, run) => ({ name, title, description, input: z.strictObject(shape), output: z.looseObject(output), run });

export const tools = [
	tool("list_providers", "List sandbox providers", "AI agent sandbox providers, cheapest first, 25 per page. Filter by category, billing, GPU, open source and more.", shapes.list, { recordedAt: z.string(), items: z.array(provider), ...page }, async (args) => {
		const data = listProviders(args, row);
		return { text: `${listText(data.items)}\n\n${more(Math.min(data.items.length, TEXT_ROWS), data.items.length, data.total, data.nextCursor)}`, data };
	}),
	tool("get_provider", "Get one provider", "Everything recorded about one provider: company details, pricing, the quoted source text and the latest check.", shapes.get, { id: z.string(), pricing: z.looseObject({}), check: z.looseObject({ status: z.string() }) }, async ({ id }) => {
		const data = getProvider(id);
		const facts = [["Website", data.website], ["Pricing page", data.pricingUrl], ["Docs", data.docsUrl], ["Code", data.githubUrl], ["Category", data.category], ["Isolation", data.isolation], ["Billing", data.billing], ["$/h 2 vCPU / 4 GB", data.hourly2vcpu4gb === null ? "no public hourly price" : `$${data.hourly2vcpu4gb}`], ["Quoted from the page", data.pricing.sourceQuote], ["Price read from", data.priceSource], ["Latest check", `${data.check.status}${data.check.checkedAt ? ` at ${data.check.checkedAt}` : ""}`], ["Free tier", data.freeTier], ["GPU", yes(data.gpu)], ["Open source", yes(data.openSource)], ["Licence", data.license], ["Comparable rate", yes(data.comparable)], ["Note", data.note]];
		return { text: `## ${data.name}\n${data.description}\n\n${table(["Field", "Value"], facts)}\n\n– means not verified.`, data };
	}),
	tool("search_providers", "Search providers", "Find providers by words in their name, description or category.", shapes.search, { items: z.array(provider), total: z.number() }, async (args) => {
		const data = searchProviders(args);
		return { text: data.total ? `${listText(data.items)}\n\n${data.items.length} of ${data.total} matches.` : `No provider matches "${args.q}".`, data };
	}),
	tool("compare_providers", "Compare providers", "Side-by-side table of 2 to 10 providers.", shapes.compare, { recordedAt: z.string(), providers: z.array(provider) }, async (args) => {
		const data = compareProviders(args);
		const fields = [["$/h 2x4", (p) => price(p.hourly2vcpu4gb)], ["Billing", (p) => p.billing], ["Category", (p) => p.category], ["Isolation", (p) => p.isolation], ["GPU", (p) => yes(p.gpu)], ["Open source", (p) => yes(p.openSource)], ["Free tier", (p) => p.freeTier], ["Comparable", (p) => yes(p.comparable)], ["Note", (p) => p.note]];
		return { text: table(["", ...data.providers.map((p) => p.name)], fields.map(([label, get]) => [label, ...data.providers.map(get)])), data };
	}),
	tool("estimate_cost", "Estimate monthly cost", "Monthly USD cost of running AI agent sandboxes, cheapest first, 10 per page. Check comparable and note before calling a provider cheapest.", shapes.estimate, { workload: z.looseObject({}), recordedAt: z.string(), results: z.array(provider), ...page, unpriced: z.array(z.string()) }, async (args) => {
		const data = estimateCost(args);
		const shown = data.results.slice(0, TEXT_ROWS);
		const lines = [
			`Cheapest first. Rates recorded ${recordedAt}.`,
			table(["Provider", "$/month", "$/hour", "Billing", "Comparable", "Note"], shown.map((r) => [r.name, r.monthly, r.hourly, r.billing, yes(r.comparable), r.note])),
			more(shown.length, data.results.length, data.total, data.nextCursor),
			data.unpriced.length ? `No public hourly price: ${data.unpriced.join(", ")}.` : "",
		];
		return { text: lines.filter(Boolean).join("\n\n"), data };
	}),
	tool("price_status", "Stored price check results", "Results of the daily price check. confirmed means the recorded quote was found on the pricing page at checkedAt; no_quote means the page was fetched but nothing is recorded to look for; not_fetched means there is no pricing page to fetch.", shapes.status, { lastRunAt: z.string().nullable(), stale: z.boolean(), summary: z.looseObject({}), items: z.array(z.looseObject({ id: z.string(), status: z.string() })), ...page }, async (args) => {
		const data = priceStatus(args);
		const s = data.summary;
		const shown = data.items.slice(0, TEXT_ROWS);
		const lines = [
			`Last run ${data.lastRunAt || "never"}${data.stale ? " (STALE: over 36 hours old)" : ""}. ${s.confirmed} confirmed, ${s.changed} changed, ${s.unreachable} unreachable, ${s.needs_browser} need a browser, ${s.no_quote} have no quote, ${s.not_fetched} not fetched.`,
			table(["Provider", "Status", "HTTP", "Checked"], shown.map((r) => [r.name, r.status, r.httpStatus, r.checkedAt])),
			more(shown.length, data.items.length, data.total, data.nextCursor),
		];
		return { text: lines.join("\n\n"), data };
	}),
];
