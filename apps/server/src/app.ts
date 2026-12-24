import Fastify from "fastify";
import type { Agent, Attachment } from "@chat-cli/core";
import { sessionRoutes } from "./routes/sessions.js";
import { turnRoutes } from "./routes/turns.js";
import { streamRoutes } from "./routes/stream.js";
import { miscRoutes } from "./routes/misc.js";

export function buildApp(agent: Agent) {
  const app = Fastify({ logger: false, bodyLimit: 20 * 1024 * 1024 });
  const uploads = new Map<string, Attachment>();
  sessionRoutes(app, agent);
  turnRoutes(app, agent, uploads);
  streamRoutes(app, agent);
  miscRoutes(app, agent, uploads);
  return app;
}
