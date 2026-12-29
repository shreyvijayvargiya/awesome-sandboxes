/* npm run check: prints which recorded prices no longer appear on the pricing page. */
import { readFileSync } from "node:fs";
import { checkAll } from "./lib/check.js";

const { providers } = JSON.parse(readFileSync(new URL("./rates.json", import.meta.url)));
const report = await checkAll(providers);
for (const r of report.providers) console.log(r.status.padEnd(12), r.id, r.missing?.join(" ") || r.detail || "");
console.log(report.summary);
