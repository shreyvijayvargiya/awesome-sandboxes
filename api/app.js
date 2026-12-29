import { createHash } from "node:crypto";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import { priced, providers, recordedAt } from "./lib/data.js";
import { InputError, fromQuery, parse } from "./lib/inputs.js";
import { createMcpServer } from "./lib/mcp.js";
import { SORTS } from "./lib/query.js";
import { startRun } from "./lib/refresh.js";
import { estimateCost, getProvider, listProviders, priceStatus, shapes } from "./lib/service.js";
import { tools } from "./lib/tools.js";

export const markdown = (origin) =>
	[
		"# AI agent sandbox prices",
		"",
		`${providers.length} providers, ${priced.length} with a published hourly price. USD per hour for 2 vCPU / 4 GB at full use. Recorded ${recordedAt} from each provider's pricing page; confirm there before buying.`,
		"",
		"| Provider | id | $/h | Billing | Note | Source |",
		"|---|---|---|---|---|---|",
		...[...priced].sort((a, b) => SORTS.price(a) - SORTS.price(b)).map((p) => `| ${p.name} | ${p.id} | ${p.hourly2vcpu4gb} | ${p.billing} | ${p.notes || ""} | ${p.pricingUrl} |`),
		"",
		"## API",
		`- ${origin}/v1/providers (JSON, 25 a page: limit, cursor, q, category, billing, gpu, openSource, selfHostable, freeTier, mcpServer, maxHourly, region, priced, priceSource, comparableOnly, sort)`,
		`- ${origin}/v1/providers/{id}`,
		`- ${origin}/v1/estimate?agents=10&hours=4&days=30&vcpu=2&ram=4&providers=e2b,daytona`,
		`- ${origin}/v1/status (results of the daily price check)`,
		`- ${origin}/openapi.json`,
		`- ${origin}/mcp (MCP server for Claude and ChatGPT)`,
		"",
		"Add or fix a provider: https://github.com/shreyvijayvargiya/awesome-sandboxes",
		"",
	].join("\n");

const openapi = (origin) => {
	const query = (shape) => {
		const schema = z.toJSONSchema(z.object(shape), { io: "input" });
		return Object.entries(schema.properties).map(([name, s]) => ({
			name,
			in: "query",
			required: (schema.required || []).includes(name),
			description: s.description,
			schema: s,
			...(s.type === "array" ? { style: "form", explode: false } : {}),
		}));
	};
	const responses = { 200: { description: "OK" }, 304: { description: "Not modified" }, 400: { description: 'Invalid input: {"error": message}' } };
	const get = (operationId, summary, parameters = []) => ({ get: { operationId, summary, parameters, responses } });
	return {
		openapi: "3.1.0",
		info: { title: "AI agent sandbox prices", version: "2.0.0" },
		servers: [{ url: origin }],
		components: { securitySchemes: { bearer: { type: "http", scheme: "bearer" } } },
		paths: {
			"/v1/providers": get("listProviders", "Providers, one page at a time: items, nextCursor, total", query(shapes.list)),
			"/v1/providers/{id}": {
				get: { operationId: "getProvider", summary: "One provider with its latest check", parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], responses: { 200: { description: "OK" }, 404: { description: "Unknown id" } } },
			},
			"/v1/estimate": get("estimateCost", "Monthly cost of a workload per provider, cheapest first", query(shapes.estimate)),
			"/v1/status": get("priceStatus", "Stored results of the daily price check", query(shapes.status)),
			"/v1/status/refresh": { post: { operationId: "startPriceCheck", summary: "Start a price check (needs a bearer token)", security: [{ bearer: [] }], responses: { 202: { description: "Started" }, 401: { description: "Unauthorized" }, 503: { description: "Not configured" } } } },
		},
	};
};

export const app = new Hono();
app.use("*", cors({ origin: "*", allowHeaders: ["content-type", "accept", "if-none-match", "authorization", "mcp-protocol-version", "mcp-session-id"], exposeHeaders: ["etag"] }));

/** ETag and cache headers for the read routes. Data only changes on deploy. */
const cached = async (c, next) => {
	await next();
	if (c.req.method !== "GET" || c.res.status !== 200) return;
	const body = await c.res.clone().text();
	const etag = `"${createHash("sha1").update(body).digest("base64url")}"`;
	const headers = new Headers(c.res.headers);
	headers.set("etag", etag);
	headers.set("cache-control", "public, max-age=60, s-maxage=600, stale-while-revalidate=3600");
	const match = (c.req.header("if-none-match") || "").split(",").map((v) => v.trim().replace(/^W\//, ""));
	c.res = undefined;
	c.res = match.includes(etag) ? new Response(null, { status: 304, headers }) : new Response(body, { status: 200, headers });
};
app.use("/v1/*", cached);

const originOf = (c) => {
	const u = new URL(c.req.url);
	return u.hostname === "localhost" ? u.origin : `https://${u.host}`;
};
const input = (c, shape) => parse(z.strictObject(shape), fromQuery(shape, c.req.query()));

const md = (c) => c.body(markdown(originOf(c)), 200, { "content-type": "text/markdown; charset=utf-8" });
app.get("/", md);
app.get("/llms.txt", md);
app.get("/openapi.json", (c) => c.json(openapi(originOf(c))));
app.get("/v1/providers", (c) => c.json(listProviders(input(c, shapes.list))));
app.get("/v1/providers/:id", (c) => {
	try {
		return c.json(getProvider(c.req.param("id")));
	} catch (e) {
		if (e instanceof InputError) return c.json({ error: e.message }, 404);
		throw e;
	}
});
app.get("/v1/estimate", (c) => c.json(estimateCost(input(c, shapes.estimate))));
app.get("/v1/status", (c) => {
	const q = { ...c.req.query() };
	delete q.refresh; // sent by older clients; checks only run on a schedule
	const report = priceStatus(parse(z.strictObject(shapes.status), fromQuery(shapes.status, q)));
	return c.json(report);
});
app.post("/v1/status/refresh", async (c) => {
	const { code, body } = await startRun(c.req.header("authorization"));
	return c.json(body, code);
});
app.all("/mcp", async (c) => {
	// Stateless: a fresh server per request, which suits serverless.
	if (c.req.method !== "POST") return c.json({ error: "Send MCP requests with POST" }, 405);
	const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
	const server = createMcpServer(tools);
	await server.connect(transport);
	return transport.handleRequest(c.req.raw);
});
app.onError((e, c) => {
	if (e instanceof InputError) return c.json({ error: e.message }, 400);
	console.error(e);
	return c.json({ error: "Internal error" }, 500);
});

export default app;
