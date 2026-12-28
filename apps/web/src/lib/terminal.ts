import type { AgentEvent } from "@chat-cli/core";

/** One tool execution as the terminal shows it. */
export interface TerminalEntry {
  callId: string;
  turnId: string;
  tool: string;
  input: unknown;
  output: string;
  done: boolean;
  isError: boolean;
  exitCode: number | null | undefined;
  durationMs: number | undefined;
  /** Full text of the tool result, shown when the tool printed nothing live. */
  result: string;
  /** JSON trace from the orchestrator: module, tool, declaring file, input, outcome. */
  trace: unknown;
}

/** Folds the raw event stream into per-command entries, in the order they started. */
export function toTerminalEntries(events: AgentEvent[]): TerminalEntry[] {
  const byId = new Map<string, TerminalEntry>();
  for (const e of events) {
    if (e.type === "tool_call") {
      byId.set(e.callId, {
        callId: e.callId, turnId: e.turnId, tool: e.tool, input: e.input,
        output: "", done: false, isError: false, exitCode: undefined, durationMs: undefined, result: "", trace: undefined,
      });
    } else if (e.type === "tool_output") {
      const entry = byId.get(e.callId);
      if (entry) entry.output += e.chunk;
    } else if (e.type === "tool_result") {
      const entry = byId.get(e.callId);
      if (entry) Object.assign(entry, { done: true, isError: e.isError, exitCode: e.exitCode, durationMs: e.durationMs, result: e.text, trace: e.trace });
    }
  }
  return [...byId.values()];
}

export function commandText(entry: TerminalEntry): string {
  const input = entry.input as Record<string, unknown> | undefined;
  if (input && typeof input.command === "string") return input.command;
  return JSON.stringify(entry.input);
}

/** Latest plan published by the model in the current session. */
export function latestPlan(events: AgentEvent[]) {
  for (let i = events.length - 1; i >= 0; i--) {
    const e = events[i];
    if (e?.type === "plan_update") return e.items;
  }
  return [];
}
