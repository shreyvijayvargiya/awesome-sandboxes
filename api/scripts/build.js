/* Validates every data/providers/<id>.json and writes the combined files. `--check` fails if they are stale. */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { providerSchema } from "../lib/schema.js";

const dir = new URL("../data/providers/", import.meta.url);
const outputs = [new URL("../data/providers.json", import.meta.url), new URL("../../providers.json", import.meta.url)];

export const load = () =>
	readdirSync(dir)
		.filter((f) => f.endsWith(".json"))
		.sort()
		.map((file) => {
			const result = providerSchema.safeParse(JSON.parse(readFileSync(new URL(file, dir), "utf8")));
			if (!result.success) throw new Error(`${file}: ${result.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
			if (`${result.data.id}.json` !== file) throw new Error(`${file}: id must match the file name`);
			return result.data;
		});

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
