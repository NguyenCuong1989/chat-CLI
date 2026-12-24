import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { loadConfig, type AppConfig } from "./config.js";
import { EventBus } from "./events/index.js";
import { createKernel } from "./kernel/index.js";
import { createAnthropicClient } from "./llm/anthropic.js";
import { createDemoClient } from "./llm/demo.js";
import type { LlmClient, Message } from "./llm/types.js";
import { defaultModules } from "./modules/index.js";
import type { Module } from "./kernel/index.js";
import { runTurn, type TurnResult } from "./orchestrator/index.js";
import { attachmentBlocks, type Attachment } from "./attachments/index.js";
import { Store } from "./store/index.js";
import { randomUUID } from "node:crypto";
import { connectMcpModules, connectRemoteConsole } from "./modules/mcp/index.js";
import { remoteConsoleModule } from "./modules/console/index.js";
import { dockerModule } from "./modules/docker/index.js";

export * from "./config.js";
export * from "./events/index.js";
export * from "./kernel/index.js";
export * from "./llm/types.js";
export * from "./orchestrator/index.js";
export * from "./store/index.js";
export * from "./attachments/index.js";
export { createDemoClient } from "./llm/demo.js";

export interface Agent {
  config: AppConfig;
  bus: EventBus;
  store: Store;
  createSession(title?: string): string;
  /** Runs one user turn: loads history, calls the model loop, persists the new messages. */
  submit(args: {
    sessionId: string;
    text: string;
    attachments?: Attachment[];
    signal: AbortSignal;
  }): Promise<TurnResult>;
  abortControllers: Map<string, AbortController>;
  shutdown(): void;
}

export interface AgentOptions {
  config?: AppConfig;
  llm?: LlmClient;
  dbFile?: string;
  /** Extra modules, e.g. the tools of connected MCP servers. */
  extraModules?: readonly Module[];
}

/** The single entry point the server and the CLI both use. */
export function createAgent(options: AgentOptions = {}): Agent {
  const config = options.config ?? loadConfig();
  mkdirSync(config.workspace, { recursive: true });
  const store = new Store(options.dbFile ?? join(config.dataDir, "app.db"));
  // Settings saved through PUT /api/settings take effect again after a restart.
  const savedModel = store.getSetting("model");
  const savedMaxSteps = store.getSetting("maxSteps");
  const savedTimeout = store.getSetting("commandTimeoutS");
  if (savedModel) config.model = savedModel;
  if (savedMaxSteps) config.maxSteps = Number(savedMaxSteps);
  if (savedTimeout) config.commandTimeoutS = Number(savedTimeout);
  const demo = process.env.CHATCLI_FAKE_LLM === "1";
  const llm = options.llm ?? (demo ? createDemoClient() : createAnthropicClient(config.apiKey));
  const kernel = createKernel([...defaultModules, ...(options.extraModules ?? [])], config);
  const bus = new EventBus();
  const abortControllers = new Map<string, AbortController>();

  return {
    config,
    bus,
    store,
    abortControllers,
    createSession(title = "New chat") {
      const id = randomUUID();
      store.createSession(id, title);
      return id;
    },
    async submit({ sessionId, text, attachments = [], signal }) {
      if (!store.getSession(sessionId)) throw new Error(`unknown session ${sessionId}`);
      const history: Message[] = store.loadMessages(sessionId);
      const blocks = [...(await attachmentBlocks(attachments)), { type: "text" as const, text }];
      const userMessage: Message = { role: "user", content: blocks };
      history.push(userMessage);

      const turnId = randomUUID();
      const before = history.length;
      let result: TurnResult;
      try {
        result = await runTurn(
          { kernel, llm, bus, config },
          { sessionId, turnId, messages: history, signal },
        );
      } finally {
        // Keep what happened even if the loop threw: the user message and every step so far.
        store.appendMessages(sessionId, history.slice(before - 1));
      }
      if (store.listSessions().find((s) => s.id === sessionId)?.title === "New chat") {
        store.renameSession(sessionId, text.slice(0, 60) || "New chat");
      }
      return result;
    },
    shutdown() {
      for (const c of abortControllers.values()) c.abort();
      store.close();
    },
  };
}

/**
 * The one way every app starts the pipeline: connects the configured MCP servers and the remote
 * console (if any), then builds the agent with them as extra modules. Server, CLI and tests use this.
 */
export async function startAgent(options: AgentOptions = {}): Promise<Agent> {
  const remote = await connectRemoteConsole();
  const extraModules = [
    ...(options.extraModules ?? []),
    ...(await connectMcpModules()),
    // The docker module reads Docker Model Runner only through the remote console, so it exists only when one is connected.
    ...(remote ? [remoteConsoleModule(remote), dockerModule(remote)] : []),
  ];
  return createAgent({ ...options, extraModules });
}
