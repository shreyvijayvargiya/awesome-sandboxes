/* The shape of data/providers/<id>.json. A field nobody could verify is null, never a guess. */
import { z } from "zod";
import { PRICE_SOURCES, lintQuote } from "./lint.js";

export const CATEGORIES = ["managed sandbox", "VM/microVM", "container runtime", "browser sandbox", "code interpreter API", "agent platform", "self-hosted OSS"];
export const ISOLATION = ["Firecracker", "gVisor", "container", "VM", "WASM", "other"];
export const BILLING = ["while running", "active time", "per execution", "flat", "contact sales"];

const url = z.url({ protocol: /^https?$/ }).nullable();
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}/);
const positive = z.number().positive();

export const rateSchema = z.discriminatedUnion("type", [
	z.strictObject({ type: z.literal("resources"), vcpuHour: z.number().min(0), gibHour: z.number().min(0) }),
	z.strictObject({ type: z.literal("size"), hour: positive, vcpu: positive, gib: positive }),
	z.strictObject({ type: z.literal("unit"), unitHour: positive, vcpu: positive, gib: positive }),
]);

export const providerSchema = z
	.strictObject({
		id: z.string().regex(/^[a-z0-9-]+$/),
		name: z.string().min(1),
		website: z.url({ protocol: /^https?$/ }),
		pricingUrl: url,
		docsUrl: url,
		githubUrl: url,
		logoUrl: url,
		description: z.string().min(1).max(200),
		category: z.enum(CATEGORIES),
		openSource: z.boolean().nullable(),
		license: z.string().nullable(),
		selfHostable: z.boolean().nullable(),
		hq: z.string().length(2).nullable(),
		founded: z.number().int().min(1990).max(2100).nullable(),
		isolation: z.enum(ISOLATION).nullable(),
		regions: z.array(z.string()).nullable(),
		gpu: z.boolean().nullable(),
		maxSessionLength: z.string().nullable(),
		coldStartMs: positive.nullable(),
		sdks: z.array(z.string()).nullable(),
		mcpServer: z.boolean().nullable(),
		mcpServerUrl: url,
		freeTier: z.string().nullable(),
		billing: z.enum(BILLING).nullable(),
		pricing: z.strictObject({
			perVcpuHour: z.number().min(0).nullable(),
			perGbRamHour: z.number().min(0).nullable(),
			hourly2x4: positive.nullable(),
			currency: z.enum(["USD", "EUR"]).nullable(),
			unit: z.string().nullable(),
			sourceQuote: z.string().superRefine((q, ctx) => lintQuote(q).forEach((flag) => ctx.addIssue({ code: "custom", message: `sourceQuote ${flag}` }))).nullable(),
		}),
		priceSource: z.enum(PRICE_SOURCES).nullable(),
		notes: z.string().nullable(),
		comparable: z.boolean(),
		checkMode: z.enum(["http", "browser"]),
		rate: rateSchema.nullable(),
		watch: z.array(z.string()),
		recordedAt: date,
		lastCheckedAt: date.nullable(),
	})
	.refine((p) => (p.rate === null) === (p.pricing.hourly2x4 === null), "rate and pricing.hourly2x4 must be set together")
	.refine((p) => Boolean(p.pricing.sourceQuote) === (p.priceSource !== null), "priceSource goes with sourceQuote")
	.refine((p) => p.priceSource !== "blog" || !p.comparable, "a price from a blog post is not comparable")
	.refine((p) => !p.rate || (p.pricing.sourceQuote && p.pricingUrl), "a priced provider needs pricingUrl and sourceQuote");
