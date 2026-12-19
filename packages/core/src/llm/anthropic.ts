import Anthropic from "@anthropic-ai/sdk";
import type { LlmClient, ModelRequest, ModelResponse } from "./types.js";

export function createAnthropicClient(apiKey: string | undefined): LlmClient {
  const client = apiKey ? new Anthropic({ apiKey }) : undefined;
  return {
    async complete(req: ModelRequest): Promise<ModelResponse> {
      if (!client) throw new Error("Chưa có ANTHROPIC_API_KEY. Đặt khóa trong file .env rồi khởi động lại server.");
      const stream = client.messages.stream(
        {
          model: req.model,
          max_tokens: req.maxTokens,
          system: req.system,
          messages: req.messages as Anthropic.MessageParam[],
          tools: req.tools as Anthropic.Tool[],
        },
        { signal: req.signal },
      );
      stream.on("text", (delta) => req.onText(delta));
      const message = await stream.finalMessage();
      return { content: message.content as ModelResponse["content"], stopReason: message.stop_reason };
    },
  };
}
