import type { ToolSchema } from "../kernel/index.js";

export type ContentBlock =
  | { type: "text"; text: string }
  | { type: "image"; source: { type: "base64"; media_type: string; data: string } }
  | { type: "tool_use"; id: string; name: string; input: unknown }
  | { type: "tool_result"; tool_use_id: string; content: string; is_error?: boolean };

export interface Message {
  role: "user" | "assistant";
  content: ContentBlock[];
}

export interface ModelRequest {
  model: string;
  maxTokens: number;
  system: string;
  messages: Message[];
  tools: ToolSchema[];
  signal: AbortSignal;
  onText(delta: string): void;
}

export interface ModelResponse {
  content: ContentBlock[];
  stopReason: string | null;
}

/** The only boundary to the model provider. Tests replace it with a fake. */
export interface LlmClient {
  complete(req: ModelRequest): Promise<ModelResponse>;
}
