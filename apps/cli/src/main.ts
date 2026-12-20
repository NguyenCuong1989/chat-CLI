import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { startAgent, type AgentEvent } from "@chat-cli/core";

const agent = await startAgent();
let sessionId = agent.createSession();
const dim = (s: string) => `\x1b[2m${s}\x1b[0m`;
const red = (s: string) => `\x1b[31m${s}\x1b[0m`;
const green = (s: string) => `\x1b[32m${s}\x1b[0m`;

/** Prints the same events the web terminal shows, as plain text. */
function render(e: AgentEvent): void {
  switch (e.type) {
    case "tool_call":
      stdout.write(`\n${green("$")} ${e.tool} ${dim(JSON.stringify(e.input))}\n`);
      break;
    case "tool_output":
      stdout.write(e.stream === "stderr" ? red(e.chunk) : e.chunk);
      break;
    case "tool_result":
      // Shell tools already streamed their output; other modules return only a result, so print it here.
      if (e.module !== "shell") stdout.write(`${e.text}\n`);
      stdout.write(dim(`  ${e.isError ? "lỗi" : "xong"} · ${e.durationMs} ms\n`));
      break;
    case "llm_text":
      stdout.write(e.delta);
      break;
    case "plan_update":
      stdout.write(dim(`\n  kế hoạch: ${e.items.filter((i) => i.status === "done").length}/${e.items.length} xong\n`));
      break;
    case "error":
      stdout.write(red(`\n! ${e.message}\n`));
      break;
    default:
      break;
  }
}

agent.bus.subscribe(sessionId, render);

const rl = createInterface({ input: stdin, output: stdout });
const controller = { current: null as AbortController | null };
process.on("SIGINT", () => {
  if (controller.current) controller.current.abort();
  else process.exit(0);
});

console.log(dim(`chat-cli · ${agent.config.model} · workspace ${agent.config.workspace}`));
console.log(dim("/exit thoát · /reset cuộc trò chuyện mới · /session xem phiên · /help trợ giúp · Ctrl+C dừng lượt đang chạy"));

for (;;) {
  const line = (await rl.question("\n› ")).trim();
  if (!line) continue;
  if (line === "/exit") break;
  if (line === "/help") {
    console.log(dim("/exit  /reset  /session  /help"));
    continue;
  }
  if (line === "/session") {
    console.log(dim(`phiên hiện tại: ${sessionId}`));
    continue;
  }
  if (line === "/reset") {
    sessionId = agent.createSession();
    agent.bus.subscribe(sessionId, render);
    console.log(dim("cuộc trò chuyện mới"));
    continue;
  }
  controller.current = new AbortController();
  const result = await agent.submit({ sessionId, text: line, signal: controller.current.signal });
  controller.current = null;
  stdout.write(`\n${dim(`[${result.status}]`)}\n`);
}

rl.close();
agent.shutdown();
