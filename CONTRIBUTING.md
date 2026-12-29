# Contributing

One provider per pull request. No affiliate links.

## Add or fix a provider

1. Copy an existing file in `api/data/providers/` to `api/data/providers/<id>.json`. The id is the name in lower case with hyphens, and never changes once published.
2. Fill only what you can verify on the provider's own site, docs, pricing page or repository. Everything else is `null`.
3. Run these in `api/` and commit the result, including the two generated `providers.json` files:

```bash
npm install
npm run build
npm test
```

## Fields

| Field | Notes |
|---|---|
| `description` | One line, in your own words |
| `category` | `managed sandbox`, `VM/microVM`, `container runtime`, `browser sandbox`, `code interpreter API`, `agent platform`, `self-hosted OSS` |
| `isolation` | `Firecracker`, `gVisor`, `container`, `VM`, `WASM`, `other`; only if the provider states it |
| `hq`, `founded` | Two-letter country code and year, only if the provider states them |
| `coldStartMs` | Only a number the provider publishes |
| `billing` | `while running`, `active time`, `per execution`, `flat`, or `contact sales` when there is no public price |

## Prices

- `website`: the product's homepage. The pricing page goes in `pricingUrl`.
- `pricing.sourceQuote`: the exact text on `pricingUrl` that states one price, at most 15 words. The checker looks for it. The build rejects quotes that repeat a word or number, start or end mid-phrase, hold two prices or include navigation words such as Deploy, Popular, Monthly or Hourly.
- `priceSource`: `pricing_page`, `docs`, `product_page` or `blog`. `null` without a quote. A blog price is never `comparable`.
- A figure from a savings calculator, another product or a free credit is not the price.
- `watch`: other strings on the same page that must still be there, such as the memory rate.
- `rate`: how the price scales. `{"type":"resources","vcpuHour":0.05,"gibHour":0.016}`, or `{"type":"size","hour":0.16,"vcpu":2,"gib":4}` for a fixed size.
- `pricing.hourly2x4`: the hourly price of 2 vCPU / 4 GB from that rate, in the listed currency.
- `comparable`: `false` for shared CPU, preemptible, or overage-only rates. Explain why in `notes`.
- `checkMode`: `browser` if the page only shows prices with JavaScript.
- No public price: `rate`, `hourly2x4` and `sourceQuote` are `null`.
