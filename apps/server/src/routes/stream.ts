import type { FastifyInstance } from "fastify";
import type { Agent } from "@chat-cli/core";
import { writeSse } from "../sse.js";

/** Replays what happened so far, then streams live events for one session. */
export function streamRoutes(app: FastifyInstance, agent: Agent): void {
  app.get<{ Params: { id: string } }>("/api/sessions/:id/events", (req, reply) => {
    const sessionId = req.params.id;
    reply.hijack();
    reply.raw.writeHead(200, {
      "content-type": "text/event-stream",
      "cache-control": "no-cache",
      connection: "keep-alive",
    });
    for (const event of agent.bus.replay(sessionId)) writeSse(reply, event);
    const unsubscribe = agent.bus.subscribe(sessionId, (event) => writeSse(reply, event));
    const heartbeat = setInterval(() => reply.raw.write(": ping\n\n"), 15_000);
    req.raw.on("close", () => {
      clearInterval(heartbeat);
      unsubscribe();
    });
  });
}
