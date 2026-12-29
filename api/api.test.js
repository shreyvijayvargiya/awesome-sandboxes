import assert from "node:assert/strict";
import { test } from "node:test";
import { app } from "./app.js";
import { priced as dataset } from "./lib/data.js";
import { checkProvider, found, normalize } from "./lib/check.js";

const json = async (path) => (await app.request(path)).json();

test("price matching ignores markup but not extra digits", () => {
	assert.ok(found(normalize("<b>$</b> 0.05 <span>0 . 0 5</span>"), "$0.05"));
	assert.ok(found(normalize("$ $ 0.14"), "$0.14"));
	assert.ok(!found(normalize("$0.0504 / hour"), "$0.05"));
});

test("a missing price is reported, never rewritten", async () => {
	const p = dataset[0];
	const r = await checkProvider(p, async () => new Response("<p>$9</p>"));
	assert.equal(r.status, "changed");
	assert.deepEqual(r.missing, [p.pricing.sourceQuote, ...p.watch]);
	assert.equal((await checkProvider(p, async () => new Response("", { status: 403 }))).status, "unreachable");
});

test("providers have unique ids, https sources and positive prices", async () => {
	const { providers } = await json("/v1/providers");
	assert.equal(new Set(providers.map((p) => p.id)).size, providers.length);
	assert.ok(providers.length >= 180);
	for (const p of providers.filter((x) => x.rate)) assert.ok(p.pricingUrl.startsWith("https://") && p.hourly2vcpu4gb > 0 && p.pricing.sourceQuote, p.id);
	// Ids published with the first version of the API stay.
	for (const id of ["e2b", "daytona", "modal-sandboxes", "fly-io-sprites", "upstash-box", "agent-37", "superserve", "morph-cloud"]) assert.ok(providers.some((p) => p.id === id), id);
});

test("estimate multiplies rates by time", async () => {
	const { results } = await json("/v1/estimate?agents=1&hours=1&days=1&providers=e2b");
	assert.equal(results[0].monthly, 0.17);
	assert.equal(results[0].hourly, 0.1656);
});

test("markdown, openapi and MCP respond", async () => {
	assert.match(await (await app.request("/")).text(), /\| Provider \| id \|/);
	assert.equal((await json("/openapi.json")).openapi, "3.1.0");
	const res = await app.request("/mcp", {
		method: "POST",
		headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
		body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "estimate_cost", arguments: { providers: ["e2b"] } } }),
	});
	assert.equal((await res.json()).result.structuredContent.results[0].id, "e2b");
});

const call = async (name, args) => {
	const res = await app.request("/mcp", {
		method: "POST",
		headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
		body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }),
	});
	return (await res.json()).result;
};

test("bad input fails loudly over REST and MCP", async () => {
	for (const [args, pattern] of [
		[{ agents: -1 }, /agents must be a whole number from 1 to 10000/],
		[{ agents: 1.5 }, /agents must be/],
		[{ hours: 30 }, /hours must be a number from 0 to 24/],
		[{ ram: 0 }, /ram must be/],
		[{ providers: ["nope"] }, /^Unknown provider id: nope\. Use list_providers to see ids\.$/],
		[{ agent: 3 }, /Unknown argument: agent/],
	]) {
		const r = await call("estimate_cost", args);
		assert.equal(r.isError, true, JSON.stringify(args));
		assert.match(r.content[0].text, pattern);
		const query = new URLSearchParams(Object.entries(args).map(([k, v]) => [k, String(v)]));
		const res = await app.request(`/v1/estimate?${query}`);
		assert.equal(res.status, 400, JSON.stringify(args));
		assert.match((await res.json()).error, pattern);
	}
});

test("estimate math: alwaysOn, rounding and comparableOnly", async () => {
	const one = async (query) => (await json(`/v1/estimate?agents=2&hours=1&days=10&${query}`)).results;
	// E2B bills while running: 730 h a box when always on. Sprites bills active time only.
	assert.equal((await one("providers=e2b&alwaysOn=1"))[0].monthly, Math.round(0.1656 * 730 * 2 * 100) / 100);
	assert.equal((await one("providers=fly-io-sprites&alwaysOn=1"))[0].monthly, (await one("providers=fly-io-sprites"))[0].monthly);
	const all = await one("comparableOnly=true");
	assert.ok(all.every((r) => r.comparable) && all.length < dataset.length);
	assert.ok((await one("")).some((r) => r.id === "agent-37" && !r.comparable && r.note));
});

test("every tool has a title, schemas and instructions are sent", async () => {
	const post = async (method, params) => {
		const res = await app.request("/mcp", { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) });
		return (await res.json()).result;
	};
	const init = await post("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "t", version: "1" } });
	assert.match(init.instructions, /confirm on that page/);
	const { tools } = await post("tools/list", {});
	for (const t of tools) assert.ok(t.title && t.outputSchema && t.inputSchema, t.name);
	const agents = tools.find((t) => t.name === "estimate_cost").inputSchema.properties.agents;
	assert.deepEqual([agents.minimum, agents.maximum, agents.default, Boolean(agents.description)], [1, 10000, 10, true]);
});
