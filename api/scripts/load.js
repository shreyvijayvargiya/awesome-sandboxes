/* Reads and validates every data/providers/<id>.json. */
import { readFileSync, readdirSync } from "node:fs";
import { providerSchema } from "../lib/schema.js";

const dir = new URL("../data/providers/", import.meta.url);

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
