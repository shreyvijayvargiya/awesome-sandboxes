# Sandbox prices API

A small Hono app serving `data/providers.json`, built from `data/providers/<id>.json`. No database and no AI model.

| Path | Returns |
|---|---|
| `/` , `/llms.txt` | Markdown table |
| `/v1/providers`, `/v1/providers/:id` | Rates as JSON |
| `/v1/estimate?agents=10&hours=4&days=30&vcpu=2&ram=4&providers=e2b,daytona` | Monthly cost |
| `/v1/status` (`?refresh=1`) | Whether each price is still on its pricing page |
| `/openapi.json` | OpenAPI description |
| `/mcp` | MCP server (add it as a connector in Claude or ChatGPT) |

```bash
npm install
npm run dev     # http://localhost:8787
npm test
npm run check   # check every pricing page from your machine
```

## Add a provider

See [CONTRIBUTING.md](../CONTRIBUTING.md) for the file format.
