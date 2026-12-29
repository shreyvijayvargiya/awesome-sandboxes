/* Validates every data/providers/<id>.json and writes the combined files. `--check` fails if they are stale. */
import { readFileSync, writeFileSync } from "node:fs";
import { load } from "./load.js";

const outputs = [new URL("../data/providers.json", import.meta.url), new URL("../../providers.json", import.meta.url)];

const providers = load();
const combined = JSON.stringify({ recordedAt: providers.map((p) => p.recordedAt).sort().at(-1), count: providers.length, providers }, null, 1) + "\n";
if (process.argv.includes("--check")) {
	const stale = outputs.filter((f) => readFileSync(f, "utf8") !== combined);
	if (stale.length) {
		console.error("Combined data is out of date. Run `npm run build` and commit the result.");
		process.exit(1);
	}
} else {
	for (const f of outputs) writeFileSync(f, combined);
}
console.log(`${providers.length} providers valid`);
