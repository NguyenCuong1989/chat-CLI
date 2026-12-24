import { z } from "zod";
import type { Module, Tool, ToolOutput } from "../../kernel/index.js";

/**
 * A console on a remote machine. The model sees only the console tools below;
 * how a command reaches the machine (here: an MCP server's process tools) is
 * hidden behind this interface.
 */
export interface RemoteConsole {
  run(request: {
    shell: "powershell" | "cmd";
    command: string;
    cwd?: string;
    timeoutMs: number;
    signal: AbortSignal;
  }): Promise<ToolOutput>;
}

const consoleInput = z.object({
  command: z.string().min(1).describe("Dòng lệnh cần chạy trên máy điều khiển từ xa."),
  cwd: z.string().optional().describe("Thư mục làm việc trên máy đó."),
  timeout_s: z.number().positive().optional().describe("Số giây tối đa trước khi dừng lệnh."),
});

function consoleTool(name: string, description: string, shell: "powershell" | "cmd", remote: RemoteConsole): Tool<typeof consoleInput> {
  return {
    name,
    description,
    input: consoleInput,
    async run(input, ctx) {
      return remote.run({
        shell,
        command: input.command,
        cwd: input.cwd,
        timeoutMs: (input.timeout_s ?? 120) * 1000,
        signal: ctx.signal,
      });
    },
  };
}

/** Console module for a remote Windows machine: PowerShell and cmd, with the same output format as the local shell. */
export function remoteConsoleModule(remote: RemoteConsole): Module {
  return {
    name: "console",
    tools: () => [
      consoleTool("run_powershell", "Chạy lệnh PowerShell trên máy điều khiển từ xa. Trả về output và exit code.", "powershell", remote),
      consoleTool("run_cmd", "Chạy lệnh cmd.exe trên máy điều khiển từ xa. Trả về output và exit code.", "cmd", remote),
    ],
  };
}
