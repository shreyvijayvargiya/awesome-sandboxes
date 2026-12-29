/* MCP over the low-level server, so schemas, titles and error text are exactly ours. */
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { InputError, parse } from "./inputs.js";

export const INSTRUCTIONS =
	"sandbox-prices lists what AI agent sandbox providers charge. Prices are USD for a 2 vCPU / 4 GB sandbox unless you ask for another size. " +
	"Results marked comparable: false are shared, preemptible or beyond-plan rates, so do not rank them as equal to dedicated sandboxes. " +
	"Prices are recorded from each provider's pricing page and can be out of date: confirm on that page before buying.";

export const createMcpServer = (tools) => {
	const server = new Server({ name: "sandbox-prices", version: "2.0.0" }, { capabilities: { tools: {} }, instructions: INSTRUCTIONS });
	server.setRequestHandler(ListToolsRequestSchema, async () => ({
		tools: tools.map((t) => ({
			name: t.name,
			title: t.title,
			description: t.description,
			inputSchema: z.toJSONSchema(t.input, { io: "input" }),
			outputSchema: z.toJSONSchema(t.output, { io: "input" }),
			annotations: { readOnlyHint: true, title: t.title },
		})),
	}));
	server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
		const tool = tools.find((t) => t.name === params.name);
		if (!tool) return { isError: true, content: [{ type: "text", text: `Unknown tool: ${params.name}` }] };
		try {
			const { text, data } = await tool.run(parse(tool.input, params.arguments));
			return { content: [{ type: "text", text }], structuredContent: data };
		} catch (e) {
			if (!(e instanceof InputError)) throw e;
			return { isError: true, content: [{ type: "text", text: e.message }] };
		}
	});
	return server;
};
