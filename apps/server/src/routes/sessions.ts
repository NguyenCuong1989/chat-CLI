import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { Agent } from "@chat-cli/core";

const titleBody = z.object({ title: z.string().trim().min(1).max(120) });

export function sessionRoutes(app: FastifyInstance, agent: Agent): void {
  app.get<{ Querystring: { q?: string } }>("/api/sessions", async (req) => ({
    sessions: agent.store.listSessions(req.query.q ?? ""),
  }));

  app.post("/api/sessions", async () => ({ id: agent.createSession() }));

  app.get<{ Params: { id: string } }>("/api/sessions/:id", async (req, reply) => {
    const session = agent.store.getSession(req.params.id);
    if (!session) return reply.code(404).send({ error: "not found" });
    return { session, messages: agent.store.loadMessages(req.params.id) };
  });

  app.patch<{ Params: { id: string } }>("/api/sessions/:id", async (req, reply) => {
    const parsed = titleBody.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.message });
    agent.store.renameSession(req.params.id, parsed.data.title);
    return { ok: true };
  });

  app.delete<{ Params: { id: string } }>("/api/sessions/:id", async (req) => {
    agent.abortControllers.get(req.params.id)?.abort();
    agent.store.deleteSession(req.params.id);
    return { ok: true };
  });

  app.get<{ Params: { id: string } }>("/api/sessions/:id/export.md", async (req, reply) => {
    const session = agent.store.getSession(req.params.id);
    if (!session) return reply.code(404).send({ error: "not found" });
    const lines = [`# ${session.title}`, ""];
    for (const m of agent.store.loadMessages(req.params.id)) {
      const text = m.content
        .filter((b): b is { type: "text"; text: string } => b.type === "text")
        .map((b) => b.text)
        .join("\n");
      if (text) lines.push(`**${m.role}**`, "", text, "");
    }
    reply.header("content-type", "text/markdown; charset=utf-8");
    reply.header("content-disposition", `attachment; filename="${session.id}.md"`);
    return lines.join("\n");
  });
}
