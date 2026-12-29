/* Starts the scheduled price check on GitHub. Off unless both secrets are configured. */
import { timingSafeEqual } from "node:crypto";

const WORKFLOW = "https://api.github.com/repos/shreyvijayvargiya/awesome-sandboxes/actions/workflows/check-prices.yml/dispatches";

const same = (a, b) => {
	const [x, y] = [Buffer.from(a), Buffer.from(b)];
	return x.length === y.length && timingSafeEqual(x, y);
};

export const startRun = async (authorization, { env = process.env, fetcher = fetch } = {}) => {
	if (!env.REFRESH_TOKEN || !env.GITHUB_DISPATCH_TOKEN) return { code: 503, body: { error: "Refresh is not configured. Prices are checked once a day." } };
	if (!same(authorization || "", `Bearer ${env.REFRESH_TOKEN}`)) return { code: 401, body: { error: "Unauthorized" } };
	const res = await fetcher(WORKFLOW, {
		method: "POST",
		headers: { authorization: `Bearer ${env.GITHUB_DISPATCH_TOKEN}`, accept: "application/vnd.github+json", "user-agent": "sandbox-prices" },
		body: JSON.stringify({ ref: "main" }),
		signal: AbortSignal.timeout(8000),
	});
	return res.ok ? { code: 202, body: { started: true } } : { code: 502, body: { error: `Could not start the check (GitHub answered ${res.status}).` } };
};
