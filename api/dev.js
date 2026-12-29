import { serve } from "@hono/node-server";
import { app } from "./app.js";

serve({ fetch: app.fetch, port: Number(process.env.PORT) || 8787 }, (i) => console.log(`http://localhost:${i.port}`));
