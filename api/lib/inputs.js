/* One set of input rules for REST and MCP. Bad input fails with a plain message; nothing is clamped. */
import { z } from "zod";

const number = (name, { min, max, fallback, int, description }) => {
	const message = `${name} must be ${int ? "a whole number" : "a number"} from ${min} to ${max}.`;
	let s = z.number({ error: message }).min(min, { error: message }).max(max, { error: message });
	if (int) s = s.int({ error: message });
	return s.default(fallback).describe(description);
};
const flag = (name, description) => z.boolean({ error: `${name} must be true or false.` }).default(false).describe(description);

export const workloadShape = {
	agents: number("agents", { min: 1, max: 10000, fallback: 10, int: true, description: "Agents running sandboxes at the same time." }),
	hours: number("hours", { min: 0, max: 24, fallback: 4, description: "Active hours per agent per day." }),
	days: number("days", { min: 1, max: 31, fallback: 30, description: "Days per month in use." }),
	vcpu: number("vcpu", { min: 0.25, max: 64, fallback: 2, description: "vCPUs per sandbox." }),
	ram: number("ram", { min: 0.25, max: 256, fallback: 4, description: "RAM per sandbox in GB." }),
	alwaysOn: flag("alwaysOn", "Keep sandboxes running 24/7. Providers that bill active time only still bill the active hours."),
};
export const comparableOnly = flag("comparableOnly", "Leave out shared, preemptible and beyond-plan rates.");

export class InputError extends Error {}

/** Parses `input` with a strict object schema and throws one readable message. */
export const parse = (schema, input) => {
	const result = schema.safeParse(input ?? {});
	if (result.success) return result.data;
	const messages = result.error.issues.map((i) => (i.code === "unrecognized_keys" ? `Unknown argument: ${i.keys.join(", ")}.` : i.message));
	throw new InputError([...new Set(messages)].join(" "));
};

/** Turns query strings into the types the schema expects, leaving bad values in place so they are reported. */
export const fromQuery = (shape, query) => {
	const out = {};
	for (const [key, raw] of Object.entries(query)) {
		if (raw === "") continue;
		let type = shape[key];
		while (type?.def?.innerType) type = type.def.innerType;
		const kind = type?.def?.type;
		if (kind === "number") out[key] = Number.isFinite(Number(raw)) ? Number(raw) : raw;
		else if (kind === "boolean") out[key] = raw === "1" || raw === "true" ? true : raw === "0" || raw === "false" ? false : raw;
		else if (kind === "array") out[key] = raw.split(",").map((x) => x.trim()).filter(Boolean);
		else out[key] = raw;
	}
	return out;
};
