import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { Agent, Attachment } from "@chat-cli/core";

const turnBody = z.object({
  text: z.string().min(1).max(100_000),
  attachmentIds: z.array(z.string()).max(20).default([]),
});

/** Pending uploads waiting to be attached to the next turn. */
export function turnRoutes(app: FastifyInstance, agent: Agent, uploads: Map<string, Attachment>): void {
  app.post<{ Params: { id: string } }>("/api/sessions/:id/turns", async (req, reply) => {
    const parsed = turnBody.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.message });
    const sessionId = req.params.id;
    if (!agent.store.getSession(sessionId)) return reply.code(404).send({ error: "not found" });
    if (agent.abortControllers.has(sessionId)) return reply.code(409).send({ error: "a turn is already running" });

    const attachments = parsed.data.attachmentIds.map((id) => uploads.get(id)).filter((a): a is Attachment => !!a);
    for (const id of parsed.data.attachmentIds) uploads.delete(id);

    const controller = new AbortController();
    agent.abortControllers.set(sessionId, controller);
    // Run in the background: progress reaches the client through the SSE stream.
    void agent
      .submit({ sessionId, text: parsed.data.text, attachments, signal: controller.signal })
      .catch((err: unknown) =>
        agent.bus.publish({
          sessionId,
          turnId: "system",
          type: "error",
          message: err instanceof Error ? err.message : String(err),
        }),
      )
      .finally(() => agent.abortControllers.delete(sessionId));

    return reply.code(202).send({ accepted: true });
  });

  app.post<{ Params: { id: string } }>("/api/sessions/:id/abort", async (req) => {
    const controller = agent.abortControllers.get(req.params.id);
    controller?.abort();
    return { aborted: Boolean(controller) };
  });
}
