import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

export interface AppConfig {
  root: string;
  workspace: string;
  dataDir: string;
  capabilitiesDir: string;
  model: string;
  maxSteps: number;
  maxTokens: number;
  commandTimeoutS: number;
  outputLimit: number;
  apiKey: string | undefined;
}

/** Walk up from `start` until the pnpm workspace root is found. */
export function findRoot(start: string = process.cwd()): string {
  let dir = resolve(start);
  for (;;) {
    if (existsSync(join(dir, "pnpm-workspace.yaml"))) return dir;
    const parent = dirname(dir);
    if (parent === dir) return resolve(start);
    dir = parent;
  }
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const root = env.CHATCLI_ROOT ? resolve(env.CHATCLI_ROOT) : findRoot();
  return {
    root,
    workspace: resolve(env.CHATCLI_WORKSPACE ?? join(root, "workspace")),
    dataDir: resolve(env.CHATCLI_DATA ?? join(root, "data")),
    capabilitiesDir: join(root, "capabilities"),
    model: env.AGENT_MODEL ?? "claude-sonnet-5-5",
    maxSteps: 50,
    maxTokens: 8192,
    commandTimeoutS: 120,
    outputLimit: 20_000,
    apiKey: env.ANTHROPIC_API_KEY || undefined,
  };
}
