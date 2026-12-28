import type { AppConfig } from "../config.js";
import type { EventBus } from "../events/bus.js";
import type { Kernel, ToolEvent } from "../kernel/index.js";
import type { ContentBlock, LlmClient, Message } from "../llm/types.js";
import { SYSTEM_PROMPT } from "../llm/system-prompt.js";

export type TurnStatus = "done" | "aborted" | "error" | "max_steps";

export interface TurnDeps {
  kernel: Kernel;
  llm: LlmClient;
  bus: EventBus;
  config: AppConfig;
}

export interface TurnInput {
  sessionId: string;
  turnId: string;
  /** History so far, including the new user message. Mutated in place with the turn's messages. */
  messages: Message[];
  signal: AbortSignal;
  maxSteps?: number;
}

export interface TurnResult {
  status: TurnStatus;
  finalText: string;
}

/**
 * The loop itself: ask the model, run whatever tools it requested in parallel,
 * feed the results back, and stop when the model answers without a tool call.
 * It holds no business logic and never decides which tool comes next.
 */
export async function runTurn(deps: TurnDeps, input: TurnInput): Promise<TurnResult> {
  const { kernel, llm, bus, config } = deps;
  const { sessionId, turnId, messages, signal } = input;
  const maxSteps = input.maxSteps ?? config.maxSteps;
  const emit = (e: Record<string, unknown> & { type: string }) =>
    bus.publish({ sessionId, turnId, ...e } as Parameters<EventBus["publish"]>[0]);

  const goal = lastUserText(messages);
  emit({ type: "turn_start", goal });

  const finish = (status: TurnStatus, finalText = ""): TurnResult => {
    emit({ type: "turn_end", status });
    return { status, finalText };
  };

  // A task written as JSON ({"steps":[{"name","input"}]}) is executed by the loop itself, one tool at a time,
  // through the same kernel and modules as a model call. The model only reads the results afterwards.
  const task = parseTask(goal);
  if (task) {
    for (const [i, step] of task.steps.entries()) {
      if (signal.aborted) return finish("aborted");
      const use = { id: `task-${i + 1}`, name: step.name, input: step.input ?? {} };
      messages.push({ role: "assistant", content: [{ type: "tool_use", ...use }] });
      const result = await runOneTool(use, { kernel, bus, config, sessionId, turnId, signal });
      messages.push({ role: "user", content: [result] });
    }
    const finalText = `Đã chạy ${task.steps.length} bước theo nhiệm vụ JSON. Xem khung terminal và kế hoạch.`;
    emit({ type: "final_answer", text: finalText });
    return finish("done", finalText);
  }

  for (let step = 0; step < maxSteps; step++) {
    if (signal.aborted) return finish("aborted");

    let response;
    try {
      response = await llm.complete({
        model: config.model,
        maxTokens: config.maxTokens,
        system: SYSTEM_PROMPT,
        messages,
        tools: kernel.schemas(),
        signal,
        onText: (delta) => emit({ type: "llm_text", delta }),
      });
    } catch (err) {
      if (signal.aborted) return finish("aborted");
      emit({ type: "error", message: errorMessage(err) });
      return finish("error");
    }

    messages.push({ role: "assistant", content: response.content });
    const toolUses = response.content.filter(
      (b): b is Extract<ContentBlock, { type: "tool_use" }> => b.type === "tool_use",
    );

    if (toolUses.length === 0) {
      const finalText = response.content
        .filter((b): b is Extract<ContentBlock, { type: "text" }> => b.type === "text")
        .map((b) => b.text)
        .join("");
      emit({ type: "final_answer", text: finalText });
      return finish("done", finalText);
    }

    const results = await Promise.all(
      toolUses.map((use) => runOneTool(use, { kernel, bus, config, sessionId, turnId, signal })),
    );
    messages.push({ role: "user", content: results });
  }

  emit({ type: "error", message: `stopped after ${maxSteps} steps (safety limit)` });
  return finish("max_steps");
}

interface OneToolDeps {
  kernel: Kernel;
  bus: EventBus;
  config: AppConfig;
  sessionId: string;
  turnId: string;
  signal: AbortSignal;
}

async function runOneTool(
  use: { id: string; name: string; input: unknown },
  deps: OneToolDeps,
): Promise<ContentBlock> {
  const { kernel, bus, config, sessionId, turnId, signal } = deps;
  const base = { sessionId, turnId };
  const module = kernel.moduleOf(use.name);
  bus.publish({ ...base, type: "tool_call", callId: use.id, tool: use.name, module, input: use.input } as never);

  const started = Date.now();
  const onToolEvent = (event: ToolEvent) => {
    if (event.type === "tool_output") {
      bus.publish({ ...base, type: "tool_output", callId: use.id, tool: use.name, stream: event.stream, chunk: event.chunk, module } as never);
    } else {
      bus.publish({ ...base, type: "plan_update", items: event.items } as never);
    }
  };

  let output;
  try {
    output = await kernel.call(use.name, use.input, { workspace: config.workspace, signal, emit: onToolEvent });
  } catch (err) {
    output = { text: errorMessage(err), isError: true };
  }

  bus.publish({
    ...base,
    type: "tool_result",
    callId: use.id,
    tool: use.name,
    module,
    text: output.text,
    isError: output.isError ?? false,
    exitCode: output.exitCode ?? null,
    durationMs: Date.now() - started,
    trace: {
      module,
      tool: use.name,
      file: module ? declaringFile(module) : null,
      input: use.input,
      ok: !(output.isError ?? false),
      exitCode: output.exitCode ?? null,
      durationMs: Date.now() - started,
    },
  } as never);

  return { type: "tool_result", tool_use_id: use.id, content: output.text, is_error: output.isError ?? false };
}

/** The file that declares a module. Modules named "mcp:<server>" are declared in modules/mcp/index.ts. */
function declaringFile(module: string): string {
  const dir = module.startsWith("mcp:") ? "mcp" : module;
  return `packages/core/src/modules/${dir}/index.ts`;
}

interface TaskStep { name: string; input?: unknown }

function parseTask(text: string): { steps: TaskStep[] } | undefined {
  try {
    const parsed = JSON.parse(text) as { steps?: unknown };
    if (!Array.isArray(parsed.steps)) return undefined;
    const steps = parsed.steps as TaskStep[];
    return steps.every((st) => typeof st?.name === "string") ? { steps } : undefined;
  } catch {
    return undefined;
  }
}

function lastUserText(messages: Message[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    if (msg?.role !== "user") continue;
    const text = msg.content.find((b): b is Extract<ContentBlock, { type: "text" }> => b.type === "text");
    if (text) return text.text;
  }
  return "";
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}
