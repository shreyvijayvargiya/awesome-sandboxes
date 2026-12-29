# sandbox-prices API

What AI agent sandbox providers charge, as REST and MCP. Served at https://sandboxes.ihatereading.in. No database and no AI model. Requests only read stored data.

## REST

| Route | What it returns |
|---|---|
| `GET /` | Markdown table of priced providers |
| `GET /v1/providers` | `items`, `nextCursor`, `total`. Query: `limit` (25, max 100), `cursor`, `q`, `category`, `billing`, `gpu`, `openSource`, `selfHostable`, `freeTier`, `mcpServer`, `maxHourly`, `region`, `priced`, `priceSource` (`pricing_page`, `docs`, `product_page`, `blog`), `comparableOnly`, `sort` (`price`, `name`, `recordedAt`) |
| `GET /v1/providers/{id}` | One provider with its latest check |
| `GET /v1/estimate` | Monthly cost, cheapest first. `agents`, `hours`, `days`, `vcpu`, `ram`, `alwaysOn`, `providers`, `comparableOnly`, `limit`, `cursor` |
| `GET /v1/status` | Results of the daily price check: `confirmed`, `changed`, `unreachable`, `needs_browser`, `no_quote`, `not_fetched`. Filter with `status` and `priced` |
| `POST /v1/status/refresh` | Starts a check (bearer token) |
| `GET /openapi.json` | Full parameter schemas |

Bad input returns 400 with `{"error": "..."}`.

## MCP

`https://sandboxes.ihatereading.in/mcp`. Tools: `list_providers`, `get_provider`, `search_providers`, `compare_providers`, `estimate_cost`, `price_status`.

```bash
claude mcp add --transport http sandbox-prices https://sandboxes.ihatereading.in/mcp
```

## Price checks

`.github/workflows/check-prices.yml` runs daily. It looks for each recorded quote on its pricing page, commits `data/status.json`, and opens an issue when a quote disappears. It never changes a price.

To let `POST /v1/status/refresh` start a run, set two environment variables on the host: `REFRESH_TOKEN` (the token callers send) and `GITHUB_DISPATCH_TOKEN` (a GitHub token with Actions write access to this repository).

## Develop

```bash
npm install
npm run dev
npm run build     # validate data/providers/*.json and write the combined files
npm test
npm run check     # check every pricing page now
npm run latency -- https://sandboxes.ihatereading.in
```

See [CONTRIBUTING.md](../CONTRIBUTING.md) to add a provider.
