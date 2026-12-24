import { z } from "zod";

const base = { sessionId: z.string(), turnId: z.string(), at: z.number() };

export const AgentEventSchema = z.discriminatedUnion("type", [
  z.object({ ...base, type: z.literal("turn_start"), goal: z.string() }),
  z.object({ ...base, type: z.literal("llm_text"), delta: z.string() }),
  z.object({ ...base, type: z.literal("tool_call"), callId: z.string(), tool: z.string(), module: z.string().optional(), input: z.unknown() }),
  z.object({
    ...base,
    type: z.literal("tool_output"),
    callId: z.string(),
    tool: z.string(),
    module: z.string().optional(),
    stream: z.enum(["stdout", "stderr"]),
    chunk: z.string(),
  }),
  z.object({
    ...base,
    type: z.literal("tool_result"),
    callId: z.string(),
    tool: z.string(),
    module: z.string().optional(),
    text: z.string(),
    isError: z.boolean(),
    exitCode: z.number().nullable().optional(),
    durationMs: z.number(),
    /** JSON trace of the call: module, tool, the file that declares the module, input, outcome. */
    trace: z.unknown().optional(),
  }),
  z.object({
    ...base,
    type: z.literal("plan_update"),
    items: z.array(z.object({ id: z.string(), text: z.string(), status: z.enum(["pending", "in_progress", "done"]) })),
  }),
  z.object({ ...base, type: z.literal("final_answer"), text: z.string() }),
  z.object({ ...base, type: z.literal("error"), message: z.string() }),
  z.object({ ...base, type: z.literal("turn_end"), status: z.enum(["done", "aborted", "error", "max_steps"]) }),
]);

export type AgentEvent = z.infer<typeof AgentEventSchema>;
export type AgentEventInput = AgentEvent extends infer E ? (E extends unknown ? Omit<E, "at"> : never) : never;
