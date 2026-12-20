import type { z } from "zod";
import type { AppConfig } from "../config.js";

/** Events a tool may publish while it runs. The orchestrator adds session and turn ids. */
export type ToolEvent =
  | { type: "tool_output"; stream: "stdout" | "stderr"; chunk: string }
  | { type: "plan_update"; items: PlanItem[] };

export interface PlanItem {
  id: string;
  text: string;
  status: "pending" | "in_progress" | "done";
}

export interface CapabilityEntry {
  module: string;
  name: string;
  description: string;
}

export interface ToolContext {
  workspace: string;
  signal: AbortSignal;
  emit(event: ToolEvent): void;
  /** Every module and tool the kernel loaded. Filled in by the kernel on each call. */
  capabilities?: () => CapabilityEntry[];
}

export interface ToolOutput {
  text: string;
  isError?: boolean;
  exitCode?: number | null;
}

/** A single callable capability. Its schema is the only description the model sees. */
export interface Tool<S extends z.ZodType = z.ZodType<any, any>> {
  name: string;
  description: string;
  input: S;
  /** JSON Schema supplied by a remote server; used instead of zod when present. */
  jsonSchema?: Record<string, unknown>;
  run(input: z.infer<S>, ctx: ToolContext): Promise<ToolOutput>;
}

/** A module owns a group of related tools and declares them itself. */
export interface Module {
  name: string;
  tools(config: AppConfig): Tool[];
}
