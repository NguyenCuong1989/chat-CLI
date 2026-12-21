import { z } from "zod";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import type { Module, Tool, ToolOutput } from "../../kernel/index.js";
import type { RemoteConsole } from "../console/index.js";

/**
 * MCP servers the chat-CLI connects to. Their tools are not declared here:
 * each server lists its own tools (tools/list) and runs them (tools/call).
 *
 * CHATCLI_MCP_SERVERS is a JSON array:
 *   [{"name":"ple","url":"https://host/mcp","headers":{"Authorization":"Bearer ..."}}]
 */
interface McpServerConfig {
  name: string;
  url: string;
  headers?: Record<string, string>;
  /** "console": the server is the transport of the remote console; its tools are not shown to the model. */
  role?: "console" | "tools";
}

function parseServers(raw: string | undefined): McpServerConfig[] {
  if (!raw) return [];
  const parsed = JSON.parse(raw) as McpServerConfig[];
  return parsed.map((s) => ({ name: s.name, url: s.url, headers: s.headers, role: s.role ?? "tools" }));
}

function textOf(result: { content?: unknown }): string {
  const blocks = Array.isArray(result.content) ? result.content : [];
  return blocks
    .map((b) => (b && typeof b === "object" && (b as { type?: string }).type === "text" ? String((b as { text: string }).text) : JSON.stringify(b)))
    .join("\n");
}

async function connect(server: McpServerConfig): Promise<Client> {
  const client = new Client({ name: "chat-cli", version: "0.1.0" });
  const transport = new StreamableHTTPClientTransport(new URL(server.url), {
    requestInit: { headers: server.headers ?? {} },
  });
  await client.connect(transport);
  return client;
}

/** Connects to every configured MCP server and wraps its tools as kernel tools. */
export async function connectMcpModules(): Promise<Module[]> {
  const modules: Module[] = [];
  for (const server of parseServers(process.env.CHATCLI_MCP_SERVERS)) {
    if (server.role === "console") continue;
    const client = await connect(server);
    const listed = await client.listTools();
    const tools: Tool[] = listed.tools.map((remote) => ({
      // Prefixed with the server name so tools from different servers never collide.
      name: `${server.name}__${remote.name}`,
      description: remote.description ?? "",
      input: z.any(),
      jsonSchema: remote.inputSchema as Record<string, unknown>,
      async run(args, ctx): Promise<ToolOutput> {
        const result = (await client.callTool({ name: remote.name, arguments: args as Record<string, unknown> }, undefined, { signal: ctx.signal })) as { content?: unknown; isError?: boolean };
        return { text: textOf(result), isError: result.isError === true };
      },
    }));
    modules.push({ name: `mcp:${server.name}`, tools: () => tools });
  }
  return modules;
}

/**
 * The remote console behind the server whose role is "console". Commands run as processes
 * on that machine: start_process starts them, read_process_output is polled until they stop.
 */
export async function connectRemoteConsole(): Promise<RemoteConsole | undefined> {
  let server: McpServerConfig | undefined;
  let client: Client;
  try {
    server = parseServers(process.env.CHATCLI_MCP_SERVERS).find((s) => s.role === "console");
    if (!server) return undefined;
    client = await connect(server);
  } catch (err) {
    // A bad config, wrong URL or token must not stop the whole app: the console tools simply stay unavailable.
    console.warn(`remote console không sẵn sàng: ${(err as Error).message}`);
    return undefined;
  }
  const call = async (name: string, args: Record<string, unknown>, signal?: AbortSignal): Promise<string> => {
    const result = (await client.callTool({ name, arguments: args }, undefined, signal ? { signal } : undefined)) as { content?: unknown; isError?: boolean };
    if (result.isError) throw new Error(`${name} failed: ${textOf(result)}`);
    return textOf(result);
  };
  return {
    async run({ shell, command, cwd, timeoutMs, signal }) {
      const line = shell === "powershell"
        ? `powershell -NoLogo -NoProfile -NonInteractive -ExecutionPolicy Bypass -Command ${JSON.stringify(command)}`
        : `cmd.exe /d /s /c ${JSON.stringify(command)}`;
      // Arguments follow the PLE start_process schema: mode "shell" runs the line in the chosen shell.
      const started = JSON.parse(await call("start_process", {
        command: line,
        mode: "shell",
        shell: shell === "powershell" ? "powershell.exe" : "cmd.exe",
        ...(cwd ? { cwd } : {}),
      }, signal)) as { sessionId?: string; pid?: number };
      const handle = started.sessionId ?? started.pid;
      if (handle === undefined) throw new Error("start_process returned no session id");
      let output = "";
      const deadline = Date.now() + timeoutMs;
      for (;;) {
        const read = JSON.parse(await call("read_process_output", { sessionId: handle, offset: output.length }, signal)) as { output?: string; running?: boolean; exitCode?: number | null };
        output += read.output ?? "";
        if (read.running === false) {
          return { text: `exit_code: ${read.exitCode ?? null}\n${output}`, isError: (read.exitCode ?? 0) !== 0, exitCode: read.exitCode ?? null };
        }
        if (Date.now() > deadline || signal.aborted) {
          await call("force_terminate", { sessionId: handle }).catch(() => undefined);
          return { text: `timed out or aborted\n${output}`, isError: true, exitCode: null };
        }
        await new Promise((r) => setTimeout(r, 500));
      }
    },
  };
}
