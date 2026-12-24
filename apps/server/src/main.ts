import { startAgent } from "@chat-cli/core";
import { buildApp } from "./app.js";

const port = Number(process.env.PORT ?? 8787);
const agent = await startAgent();
const app = buildApp(agent);

const shutdown = async () => {
  agent.shutdown();
  await app.close();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

// Bound to loopback only: this is a single-user local app.
await app.listen({ port, host: "127.0.0.1" });
console.log(`chat-cli server on http://127.0.0.1:${port}`);
