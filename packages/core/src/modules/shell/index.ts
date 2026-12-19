import { z } from "zod";
import type { AppConfig } from "../../config.js";
import type { Module, Tool } from "../../kernel/index.js";
import { execCommand } from "./exec.js";

const shellInput = z.object({
  command: z.string().min(1).describe("The full command line to run."),
  cwd: z.string().optional().describe("Working directory. Defaults to the workspace."),
  timeout_s: z.number().positive().optional().describe("Seconds before the command is killed."),
});

function shellTool(
  name: string,
  description: string,
  build: (command: string) => { file: string; args: string[] },
  config: AppConfig,
): Tool<typeof shellInput> {
  return {
    name,
    description,
    input: shellInput,
    async run(input, ctx) {
      const { file, args } = build(input.command);
      return execCommand({
        file,
        args,
        cwd: input.cwd ?? config.workspace,
        timeoutMs: (input.timeout_s ?? config.commandTimeoutS) * 1000,
        outputLimit: config.outputLimit,
        ctx,
      });
    },
  };
}

/** Shell module: registers only the consoles that exist on this platform. */
export const shellModule: Module = {
  name: "shell",
  tools(config) {
    if (process.platform === "win32") {
      return [
        shellTool(
          "run_powershell",
          "Run a PowerShell command. Output and exit code are returned.",
          (command) => ({
            file: "powershell.exe",
            args: ["-NoLogo", "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", command],
          }),
          config,
        ),
        shellTool(
          "run_cmd",
          "Run a Windows cmd.exe command. Output and exit code are returned.",
          (command) => ({ file: "cmd.exe", args: ["/d", "/s", "/c", command] }),
          config,
        ),
      ];
    }
    return [
      shellTool(
        "run_bash",
        "Run a bash command. Output and exit code are returned.",
        (command) => ({ file: "/bin/bash", args: ["-c", command] }),
        config,
      ),
    ];
  },
};
