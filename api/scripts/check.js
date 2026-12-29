/* npm run check: checks every pricing page and stores the results. Writes new-changes.md when a quote disappears. */
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { newChanges, runChecks } from "../lib/check.js";
import { load } from "./load.js";

const read = (url, fallback) => {
	try {
		return JSON.parse(readFileSync(url, "utf8"));
	} catch {
		return fallback;
	}
};
const statusFile = new URL("../data/status.json", import.meta.url);
const changesFile = new URL("../data/changes.json", import.meta.url);
const report = new URL("../new-changes.md", import.meta.url);

const providers = load();
const previous = read(statusFile, { providers: {} });
const result = await runChecks(providers, previous.providers);
const changes = newChanges(providers, previous.providers, result.providers);
writeFileSync(statusFile, JSON.stringify(result, null, 1) + "\n");
writeFileSync(changesFile, JSON.stringify([...changes, ...read(changesFile, [])].slice(0, 500), null, 1) + "\n");
rmSync(report, { force: true });
if (changes.length) {
	writeFileSync(report, ["The recorded quote is no longer on these pricing pages. Check each one and update its file; nothing was changed automatically.", "", ...changes.map((c) => `- **${c.name}** (\`${c.id}\`): ${c.pricingUrl}\n  - recorded: \`${c.recordedQuote}\`\n  - page now: ${String(c.pageNow).replace(/[`@<>]/g, " ")}`)].join("\n") + "\n");
}
for (const [id, r] of Object.entries(result.providers)) if (["changed", "needs_browser", "unreachable"].includes(r.status)) console.log(r.status.padEnd(14), id, r.httpStatus || r.snippet || "");
console.log(result.run);
