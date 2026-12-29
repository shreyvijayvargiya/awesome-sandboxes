import { Hono } from "hono";
import { cors } from "hono/cors";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import data from "./rates.json" with { type: "json" };
import { checkAll } from "./lib/check.js";
import { hourly, hourlyPrice, rank } from "./lib/estimate.js";
import { InputError, comparableOnly, fromQuery, parse, workloadShape } from "./lib/inputs.js";
import { createMcpServer } from "./lib/mcp.js";

const { providers, recordedAt } = data;
const byId = new Map(providers.map((p) => [p.id, p]));

const view = (p) => ({
	id: p.id,
	name: p.name,
	hourly2vcpu4gb: hourly(hourlyPrice(p.rate, 2, 4)),
	billing: p.billing,
	rate: p.rate,
	note: p.note || null,
	comparable: p.comparable,
	pricingUrl: p.pricingUrl,
	recordedAt,
});
const list = () => providers.map(view).sort((a, b) => a.hourly2vcpu4gb - b.hourly2vcpu4gb);

const estimateShape = { ...workloadShape, providers: z.array(z.string({ error: "providers must be a list of ids." })).max(500).optional().describe("Provider ids from list_providers; all when omitted."), comparableOnly };
const estimateInput = z.strictObject(estimateShape);

const estimates = ({ providers: ids, comparableOnly: only, ...workload }) => {
	const unknown = (ids || []).filter((id) => !byId.has(id));
	if (unknown.length) throw new InputError(`Unknown provider id: ${unknown.join(", ")}. Use list_providers to see ids.`);
	const chosen = ids?.length ? ids.map((id) => byId.get(id)) : providers;
	return { workload, recordedAt, results: rank(chosen, workload, { comparableOnly: only }) };
};

export const markdown = (origin) =>
	[
		"# AI agent sandbox prices",
		"",
		`${providers.length} providers. USD per hour for 2 vCPU / 4 GB at full use. Rates recorded ${recordedAt} from each provider's pricing page; confirm there before buying.`,
		"",
		"| Provider | id | $/h | Billing | Note | Source |",
		"|---|---|---|---|---|---|",
		...list().map((p) => `| ${p.name} | ${p.id} | ${p.hourly2vcpu4gb} | ${p.billing === "active" ? "active time" : "while running"} | ${p.note} | ${p.pricingUrl} |`),
		"",
		"## API",
		`- ${origin}/v1/providers (JSON; add /{id} for one)`,
		`- ${origin}/v1/estimate?agents=10&hours=4&days=30&vcpu=2&ram=4&providers=e2b,daytona`,
		`- ${origin}/v1/status (is each price still on its pricing page)`,
		`- ${origin}/openapi.json`,
		`- ${origin}/mcp (MCP server for Claude and ChatGPT)`,
		"",
		"Add or fix a provider: https://github.com/shreyvijayvargiya/awesome-sandboxes",
		"",
	].join("\n");

const openapi = (origin) => {
	const schema = z.toJSONSchema(estimateInput, { io: "input" });
	const parameters = Object.entries(schema.properties).map(([name, s]) => ({ name, in: "query", required: false, description: s.description, schema: s }));
	const get = (operationId, summary, extra = []) => ({
		get: { operationId, summary, parameters: extra, responses: { 200: { description: "OK" }, 400: { description: "Invalid input: {\"error\": message}" } } },
	});
	return {
		openapi: "3.1.0",
		info: { title: "AI agent sandbox prices", version: "2.0.0" },
		servers: [{ url: origin }],
		paths: {
			"/v1/providers": get("listProviders", "List sandbox providers with rates, cheapest first"),
			"/v1/providers/{id}": get("getProvider", "One provider", [{ name: "id", in: "path", required: true, schema: { type: "string" } }]),
			"/v1/estimate": get("estimateCost", "Monthly cost of a workload per provider", parameters),
			"/v1/status": get("priceStatus", "Whether recorded prices are still on each pricing page"),
		},
	};
};

const row = z.looseObject({ id: z.string(), name: z.string(), billing: z.string(), comparable: z.boolean(), note: z.string().nullable() });
const tools = (origin) => [
	{
		name: "list_providers",
		title: "List sandbox providers",
		description: "AI agent sandbox providers with their price per hour for 2 vCPU / 4 GB, cheapest first.",
		input: z.strictObject({}),
		output: z.looseObject({ recordedAt: z.string(), providers: z.array(row) }),
		run: async () => ({ text: markdown(origin), data: { recordedAt, providers: list() } }),
	},
	{
		name: "estimate_cost",
		title: "Estimate monthly cost",
		description: "Monthly USD cost of running AI agent sandboxes, cheapest first. Check comparable and note before calling a provider cheapest.",
		input: estimateInput,
		output: z.looseObject({ workload: z.looseObject({}), recordedAt: z.string(), results: z.array(row) }),
		run: async (args) => {
			const data = estimates(args);
			const lines = data.results.map((r) => `${r.name} (${r.id}): $${r.monthly}/mo, $${r.hourly}/h${r.comparable ? "" : " [not comparable]"}${r.note ? ` - ${r.note}` : ""}`);
			return { text: `Cheapest first. Rates recorded ${recordedAt}.\n${lines.join("\n")}`, data };
		},
	},
	{
		name: "price_status",
		title: "Check recorded prices",
		description: "Whether each recorded price text is still on the provider's pricing page. confirmed means it was found there in the check at checkedAt.",
		input: z.strictObject({}),
		output: z.looseObject({ checkedAt: z.string(), summary: z.looseObject({}), providers: z.array(z.looseObject({ id: z.string(), status: z.string() })) }),
		run: async () => {
			const data = await checkAll(providers);
			return { text: `Checked ${data.checkedAt}: ${JSON.stringify(data.summary)}`, data };
		},
	},
];

export const app = new Hono();
app.use("*", cors({ origin: "*", allowHeaders: ["content-type", "accept", "mcp-protocol-version", "mcp-session-id"] }));

const originOf = (c) => {
	const u = new URL(c.req.url);
	return u.hostname === "localhost" ? u.origin : `https://${u.host}`;
};
const md = (c) => c.body(markdown(originOf(c)), 200, { "content-type": "text/markdown; charset=utf-8" });
app.get("/", md);
app.get("/llms.txt", md);
app.get("/openapi.json", (c) => c.json(openapi(originOf(c))));
app.get("/v1/providers", (c) => c.json({ recordedAt, providers: list() }));
app.get("/v1/providers/:id", (c) => {
	const p = byId.get(c.req.param("id"));
	return p ? c.json(view(p)) : c.json({ error: "Unknown provider id" }, 404);
});
app.get("/v1/estimate", (c) => c.json(estimates(parse(estimateInput, fromQuery(estimateShape, c.req.query())))));
app.onError((e, c) => {
	if (e instanceof InputError) return c.json({ error: e.message }, 400);
	console.error(e);
	return c.json({ error: "Internal error" }, 500);
});
app.get("/v1/status", async (c) => {
	const refresh = c.req.query("refresh") === "1";
	c.header("cache-control", refresh ? "no-store" : "public, s-maxage=3600, stale-while-revalidate=86400");
	return c.json(await checkAll(providers, { refresh }));
});
app.all("/mcp", async (c) => {
	// Stateless: a fresh server per request, which suits serverless.
	if (c.req.method !== "POST") return c.json({ error: "Send MCP requests with POST" }, 405);
	const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
	const server = createMcpServer(tools(originOf(c)));
	await server.connect(transport);
	return transport.handleRequest(c.req.raw);
});

export default app;
