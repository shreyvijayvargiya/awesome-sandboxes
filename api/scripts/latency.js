/* npm run latency -- [origin]: p50 and p95 of 100 sequential requests to each route. */
const origin = process.argv[2] || "http://localhost:8787";
const mcp = { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "estimate_cost", arguments: {} } }) };
for (const [label, path, init] of [["/v1/providers", "/v1/providers"], ["/v1/estimate", "/v1/estimate"], ["/mcp tools/call", "/mcp", mcp]]) {
	const times = [];
	for (let i = 0; i < 100; i += 1) {
		const start = performance.now();
		const res = await fetch(origin + path, init);
		if (!res.ok) throw new Error(`${label}: HTTP ${res.status}`);
		await res.arrayBuffer();
		times.push(performance.now() - start);
	}
	times.sort((a, b) => a - b);
	console.log(label.padEnd(16), `p50 ${times[49].toFixed(1)} ms`, `p95 ${times[94].toFixed(1)} ms`);
}
