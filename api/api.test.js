import assert from "node:assert/strict";
import { test } from "node:test";
import { app } from "./app.js";
import data from "./rates.json" with { type: "json" };
import { checkProvider, found, normalize } from "./lib/check.js";

const json = async (path) => (await app.request(path)).json();

test("price matching ignores markup but not extra digits", () => {
	assert.ok(found(normalize("<b>$</b> 0.05 <span>0 . 0 5</span>"), "$0.05"));
	assert.ok(found(normalize("$ $ 0.14"), "$0.14"));
	assert.ok(!found(normalize("$0.0504 / hour"), "$0.05"));
});

test("a missing price is reported, never rewritten", async () => {
	const p = data.providers[0];
	const r = await checkProvider(p, async () => new Response("<p>$9</p>"));
	assert.equal(r.status, "changed");
	assert.deepEqual(r.missing, p.watch);
	assert.equal((await checkProvider(p, async () => new Response("", { status: 403 }))).status, "unreachable");
});

test("providers have unique ids, https sources and positive prices", async () => {
	const { providers } = await json("/v1/providers");
	assert.equal(new Set(providers.map((p) => p.id)).size, data.providers.length);
	for (const p of providers) assert.ok(p.pricingUrl.startsWith("https://") && p.hourly2vcpu4gb > 0, p.id);
});

test("estimate multiplies rates by time", async () => {
	const { results } = await json("/v1/estimate?agents=1&hours=1&days=1&providers=e2b");
	assert.equal(results[0].monthly, 0.1656);
});

test("markdown, openapi and MCP respond", async () => {
	assert.match(await (await app.request("/")).text(), /\| Provider \| id \|/);
	assert.equal((await json("/openapi.json")).openapi, "3.1.0");
	const res = await app.request("/mcp", {
		method: "POST",
		headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
		body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "estimate_cost", arguments: { providers: ["e2b"] } } }),
	});
	assert.match((await res.json()).result.content[0].text, /"id":"e2b"/);
});
