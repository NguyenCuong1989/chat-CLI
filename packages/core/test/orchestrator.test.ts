import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { createAgent } from "../src/index.js";
import type { LlmClient, ModelRequest, ModelResponse } from "../src/llm/types.js";
import { loadConfig } from "../src/config.js";

/** Replays scripted model replies. Each entry is one model turn. */
function scriptedLlm(script: ModelResponse[]): LlmClient & { calls: ModelRequest[] } {
  const calls: ModelRequest[] = [];
  let i = 0;
  return {
    calls,
    async complete(req) {
      calls.push({ ...req, messages: structuredClone(req.messages) });
      const next = script[i++];
      if (!next) throw new Error("script exhausted");
      return next;
    },
  };
}

function makeAgent(llm: LlmClient, extra: { maxSteps?: number } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "chatcli-"));
  const config = {
    ...loadConfig({ CHATCLI_ROOT: dir, CHATCLI_WORKSPACE: join(dir, "ws"), CHATCLI_DATA: join(dir, "data") }),
    maxSteps: extra.maxSteps ?? 50,
  };
  return createAgent({ config, llm, dbFile: join(dir, "data", "test.db") });
}

describe("orchestrator loop", () => {
  it("returns plain text when the model makes no tool call", async () => {
    const llm = scriptedLlm([{ content: [{ type: "text", text: "xin chào" }], stopReason: "end_turn" }]);
    const agent = makeAgent(llm);
    const sid = agent.createSession();
    const res = await agent.submit({ sessionId: sid, text: "hi", signal: new AbortController().signal });
    expect(res).toEqual({ status: "done", finalText: "xin chào" });
    expect(agent.store.loadMessages(sid).map((m) => m.role)).toEqual(["user", "assistant"]);
    agent.shutdown();
  });

  it("runs requested tools, feeds results back, then stops on a final answer", async () => {
    const llm = scriptedLlm([
      {
        content: [{ type: "tool_use", id: "t1", name: "run_bash", input: { command: "echo hello" } }],
        stopReason: "tool_use",
      },
      { content: [{ type: "text", text: "đã xong" }], stopReason: "end_turn" },
    ]);
    const agent = makeAgent(llm);
    const sid = agent.createSession();
    const events: string[] = [];
    agent.bus.subscribe(sid, (e) => events.push(e.type));
    const res = await agent.submit({ sessionId: sid, text: "chạy echo", signal: new AbortController().signal });

    expect(res.status).toBe("done");
    const toolResult = llm.calls[1]?.messages.at(-1)?.content[0];
    expect(toolResult).toMatchObject({ type: "tool_result", tool_use_id: "t1", is_error: false });
    expect(JSON.stringify(toolResult)).toContain("hello");
    expect(events).toEqual(
      expect.arrayContaining(["turn_start", "tool_call", "tool_output", "tool_result", "final_answer", "turn_end"]),
    );
    agent.shutdown();
  });

  it("reports unknown tools and invalid input as tool errors instead of throwing", async () => {
    const llm = scriptedLlm([
      {
        content: [
          { type: "tool_use", id: "a", name: "no_such_tool", input: {} },
          { type: "tool_use", id: "b", name: "run_bash", input: { wrong: 1 } },
        ],
        stopReason: "tool_use",
      },
      { content: [{ type: "text", text: "ok" }], stopReason: "end_turn" },
    ]);
    const agent = makeAgent(llm);
    const sid = agent.createSession();
    await agent.submit({ sessionId: sid, text: "x", signal: new AbortController().signal });
    const results = llm.calls[1]?.messages.at(-1)?.content ?? [];
    expect(results).toHaveLength(2);
    expect(results.every((r) => r.type === "tool_result" && r.is_error === true)).toBe(true);
    agent.shutdown();
  });

  it("stops at the step limit and says so", async () => {
    const loop: ModelResponse = {
      content: [{ type: "tool_use", id: "x", name: "run_bash", input: { command: "true" } }],
      stopReason: "tool_use",
    };
    const agent = makeAgent(scriptedLlm(Array.from({ length: 5 }, () => loop)), { maxSteps: 3 });
    const sid = agent.createSession();
    const res = await agent.submit({ sessionId: sid, text: "loop", signal: new AbortController().signal });
    expect(res.status).toBe("max_steps");
    agent.shutdown();
  });

  it("honours an abort signal before calling the model", async () => {
    const llm = scriptedLlm([]);
    const agent = makeAgent(llm);
    const sid = agent.createSession();
    const ac = new AbortController();
    ac.abort();
    const res = await agent.submit({ sessionId: sid, text: "x", signal: ac.signal });
    expect(res.status).toBe("aborted");
    expect(llm.calls).toHaveLength(0);
    agent.shutdown();
  });
});
