/* Starts the real server and calls every MCP tool with the SDK client, which also checks each outputSchema. */
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { serve } from "@hono/node-server";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { app } from "./app.js";

let server;
let client;
before(async () => {
	server = serve({ fetch: app.fetch, port: 0 });
	await new Promise((resolve) => server.once("listening", resolve));
	client = new Client({ name: "e2e", version: "1.0.0" });
	await client.connect(new StreamableHTTPClientTransport(new URL(`http://localhost:${server.address().port}/mcp`)));
});
after(async () => {
	await client.close();
	server.close();
});

const call = (name, args = {}) => client.callTool({ name, arguments: args });

const CASES = {
	list_providers: { good: { limit: 5, comparableOnly: true }, bad: { limit: 500 } },
	get_provider: { good: { id: "e2b" }, bad: { id: "nope" } },
	search_providers: { good: { q: "firecracker" }, bad: { q: "" } },
	compare_providers: { good: { ids: ["e2b", "daytona"] }, bad: { ids: ["e2b"] } },
	estimate_cost: { good: { agents: 3, providers: ["e2b", "daytona"] }, bad: { hours: 30 } },
	price_status: { good: { status: "confirmed", limit: 5 }, bad: { status: "fine" } },
};

test("every tool is listed and has a case here", async () => {
	const { tools } = await client.listTools();
	assert.deepEqual(tools.map((t) => t.name).sort(), Object.keys(CASES).sort());
	assert.match(client.getInstructions(), /confirm on that page/);
});

for (const [name, { good, bad }] of Object.entries(CASES)) {
	test(`${name} answers, and flags bad input`, async () => {
		await client.listTools(); // lets the client validate structuredContent against outputSchema
		const ok = await call(name, good);
		assert.ok(!ok.isError, ok.content[0].text);
		assert.ok(ok.structuredContent && ok.content[0].text.length > 0);
		assert.ok(ok.content[0].text.split("\n").filter((l) => l.startsWith("|")).length <= 27, "at most 25 table rows");
		const failed = await call(name, bad);
		assert.equal(failed.isError, true);
		assert.ok(failed.content[0].text.length > 0);
	});
}

test("paging works through the tools", async () => {
	const first = await call("estimate_cost", {});
	assert.equal(first.structuredContent.results.length, 10);
	assert.match(first.content[0].text, /More pages exist/);
	const second = await call("estimate_cost", { cursor: first.structuredContent.nextCursor });
	assert.ok(second.structuredContent.results[0].monthly >= first.structuredContent.results.at(-1).monthly);
	assert.equal((await call("estimate_cost", { agents: 5, cursor: first.structuredContent.nextCursor })).isError, true);
});
