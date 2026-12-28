import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { saveAttachment, type Agent, type Attachment } from "@chat-cli/core";

const settingsBody = z.object({
  model: z.string().min(1).optional(),
  maxSteps: z.number().int().min(1).max(200).optional(),
  commandTimeoutS: z.number().min(1).max(3600).optional(),
});

const noteName = z.string().regex(/^[\w.-]+$/);

export function miscRoutes(app: FastifyInstance, agent: Agent, uploads: Map<string, Attachment>): void {
  app.get("/api/health", async () => ({ ok: true, platform: process.platform, model: agent.config.model }));

  app.get("/api/settings", async () => ({
    model: agent.config.model,
    maxSteps: agent.config.maxSteps,
    commandTimeoutS: agent.config.commandTimeoutS,
    workspace: agent.config.workspace,
    apiKeyConfigured: Boolean(agent.config.apiKey),
  }));

  app.put("/api/settings", async (req, reply) => {
    const parsed = settingsBody.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.message });
    Object.assign(agent.config, parsed.data);
    for (const [key, value] of Object.entries(parsed.data)) agent.store.setSetting(key, String(value));
    return { ok: true };
  });

  // Đuôi log của các tiến trình chạy nền (server, web) để xem trên UI. Chỉ đọc, không ghi.
  app.get<{ Querystring: { service?: string; lines?: string } }>("/api/logs", async (req, reply) => {
    const service = z.enum(["server", "web"]).safeParse(req.query.service ?? "server");
    if (!service.success) return reply.code(400).send({ error: "service must be server or web" });
    const lines = Math.min(Math.max(Number(req.query.lines ?? 200) || 200, 1), 2000);
    const file = join(agent.config.dataDir, "logs", `${service.data}.log`);
    const text = await readFile(file, "utf8").catch(() => null);
    if (text === null) return { service: service.data, lines: [], note: "chưa có log (chạy chatcli-up để tạo)" };
    return { service: service.data, lines: text.split("\n").slice(-lines) };
  });

  app.get("/api/capabilities", async () => {
    const names = (await readdir(agent.config.capabilitiesDir).catch(() => [] as string[]))
      .filter((f) => f.endsWith(".md"))
      .map((f) => f.slice(0, -3))
      .sort();
    return { notes: names };
  });

  app.get<{ Params: { name: string } }>("/api/capabilities/:name", async (req, reply) => {
    const name = noteName.safeParse(req.params.name);
    if (!name.success) return reply.code(400).send({ error: "invalid name" });
    const text = await readFile(join(agent.config.capabilitiesDir, `${name.data}.md`), "utf8").catch(() => null);
    return text === null ? reply.code(404).send({ error: "not found" }) : { name: name.data, text };
  });

  app.put<{ Params: { name: string } }>("/api/capabilities/:name", async (req, reply) => {
    const name = noteName.safeParse(req.params.name);
    const body = z.object({ text: z.string().max(200_000) }).safeParse(req.body);
    if (!name.success || !body.success) return reply.code(400).send({ error: "invalid input" });
    await writeFile(join(agent.config.capabilitiesDir, `${name.data}.md`), body.data.text, "utf8");
    return { ok: true };
  });

  app.post("/api/attachments", async (req, reply) => {
    const body = z
      .object({ name: z.string(), mime: z.string(), dataBase64: z.string() })
      .safeParse(req.body);
    if (!body.success) return reply.code(400).send({ error: body.error.message });
    try {
      const attachment = await saveAttachment(agent.config.workspace, body.data);
      uploads.set(attachment.id, attachment);
      return { id: attachment.id, name: attachment.name, kind: attachment.kind };
    } catch (err) {
      return reply.code(400).send({ error: err instanceof Error ? err.message : String(err) });
    }
  });

}
