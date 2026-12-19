import type { FastifyReply } from "fastify";
import type { AgentEvent } from "@chat-cli/core";

/** Writes one event in Server-Sent Events format. */
export function writeSse(reply: FastifyReply, event: AgentEvent): void {
  reply.raw.write(`data: ${JSON.stringify(event)}\n\n`);
}
