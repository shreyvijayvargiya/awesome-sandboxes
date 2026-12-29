import { Hono } from "hono";
import { cors } from "hono/cors";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import data from "./rates.json" with { type: "json" };
import { checkAll } from "./lib/check.js";
import { estimate, hourlyPrice } from "./lib/estimate.js";

const { providers, recordedAt } = data;
const byId = new Map(providers.map((p) => [p.id, p]));

const view = (p) => ({
	id: p.id,
	name: p.name,
	hourly2vcpu4gb: Math.round(hourlyPrice(p.rate, 2, 4) * 10000) / 10000,
	billing: p.billing,
	rate: p.rate,
	note: p.note,
	pricingUrl: p.pricingUrl,
	recordedAt,
});
const list = () => providers.map(view).sort((a, b) => a.hourly2vcpu4gb - b.hourly2vcpu4gb);

const LIMITS = { agents: [1, 500, 10], hours: [0.5, 24, 4], days: [1, 30, 30], vcpu: [1, 32, 2], ram: [1, 128, 4] };
export const parseWorkload = (q) => {
	const w = {};
	for (const [key, [lo, hi, fallback]] of Object.entries(LIMITS)) {
		const n = parseFloat(q[key]);
		w[key] = Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback;
	}
	w.alwaysOn = q.alwaysOn === "1" || q.alwaysOn === "true" || q.alwaysOn === true;
	return w;
};
const estimates = (w, ids) =>
	(ids?.length ? ids.map((i) => byId.get(i)).filter(Boolean) : providers)
		.map((p) => estimate(p, w))
		.sort((a, b) => a.monthly - b.monthly);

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
	const query = (name, type = "number") => ({ name, in: "query", required: false, schema: { type } });
	const get = (operationId, summary, parameters = []) => ({ get: { operationId, summary, parameters, responses: { 200: { description: "OK" } } } });
	return {
		openapi: "3.1.0",
		info: { title: "AI agent sandbox prices", version: "1.0.0" },
		servers: [{ url: origin }],
		paths: {
			"/v1/providers": get("listProviders", "List sandbox providers with rates, cheapest first"),
			"/v1/providers/{id}": get("getProvider", "One provider", [{ name: "id", in: "path", required: true, schema: { type: "string" } }]),
			"/v1/estimate": get("estimateCost", "Monthly cost of a workload per provider", [...Object.keys(LIMITS).map((k) => query(k)), query("alwaysOn", "boolean"), query("providers", "string")]),
			"/v1/status": get("priceStatus", "Whether recorded prices are still on each pricing page"),
		},
	};
};

const reply = (value) => ({ content: [{ type: "text", text: typeof value === "string" ? value : JSON.stringify(value) }] });
const mcpServer = (origin) => {
	const server = new McpServer({ name: "sandbox-prices", version: "1.0.0" });
	const readOnly = { readOnlyHint: true };
	server.registerTool("list_providers", { description: "Markdown table of AI agent sandbox providers and hourly prices.", annotations: readOnly }, async () => reply(markdown(origin)));
	server.registerTool(
		"estimate_cost",
		{
			description: "Monthly USD cost of running AI agent sandboxes, cheapest first. hours is active hours per agent per day.",
			inputSchema: {
				agents: z.number().optional(),
				hours: z.number().optional(),
				days: z.number().optional(),
				vcpu: z.number().optional(),
				ram: z.number().optional(),
				alwaysOn: z.boolean().optional(),
				providers: z.array(z.string()).optional().describe("Provider ids; all when omitted"),
			},
			annotations: readOnly,
		},
		async (args) => {
			const w = parseWorkload(args);
			return reply({ workload: w, recordedAt, results: estimates(w, args.providers) });
		},
	);
	server.registerTool("price_status", { description: "Checks whether each recorded price is still on the provider's pricing page.", annotations: readOnly }, async () => reply(await checkAll(providers)));
	return server;
};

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
app.get("/v1/estimate", (c) => {
	const q = c.req.query();
	const w = parseWorkload(q);
	return c.json({ workload: w, recordedAt, results: estimates(w, q.providers?.split(",")) });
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
	const server = mcpServer(originOf(c));
	await server.connect(transport);
	return transport.handleRequest(c.req.raw);
});

export default app;
