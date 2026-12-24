import type { LlmClient, Message } from "./types.js";

/**
 * Offline stand-in for the model, enabled with CHATCLI_FAKE_LLM=1.
 * It makes one real tool call (a shell command) and then answers, so the
 * whole loop and the terminal can be exercised without an API key.
 */
export function createDemoClient(): LlmClient {
  return {
    async complete({ messages, onText }) {
      const last = messages.at(-1) as Message | undefined;
      const hasToolResult = last?.content.some((b) => b.type === "tool_result");
      if (!hasToolResult) {
        const command = process.platform === "win32" ? "Get-ComputerInfo | Select-Object OsName" : "uname -a";
        return {
          content: [{ type: "tool_use", id: `demo-${Date.now()}`, name: process.platform === "win32" ? "run_powershell" : "run_bash", input: { command } }],
          stopReason: "tool_use",
        };
      }
      const answer = "Đã chạy lệnh kiểm tra hệ điều hành. Kết quả nằm trong terminal bên phải.";
      onText(answer);
      return { content: [{ type: "text", text: answer }], stopReason: "end_turn" };
    },
  };
}
