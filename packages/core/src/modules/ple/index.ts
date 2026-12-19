import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import type { AppConfig } from "../../config.js";
import type { Module, Tool, ToolOutput } from "../../kernel/index.js";

/**
 * Remote Desktop PLE plugin, as a module. Each tool writes its request to
 * `<dir>/req-<id>.json` and waits for the answer in `<dir>/res-<id>.json`.
 * The answer comes from the PLE plugin running on the Windows machine.
 * The module is active only when CHATCLI_PLE_DIR is set.
 */
function pleTool(dir: string, name: string, description: string, input: z.ZodType<any, any>): Tool {
  let seq = 0;
  return {
    name,
    description,
    input,
    async run(args, ctx): Promise<ToolOutput> {
      seq += 1;
      const id = `${name}-${seq}`;
      writeFileSync(join(dir, `req-${id}.json`), JSON.stringify({ id, tool: name, input: args }, null, 2));
      const answer = join(dir, `res-${id}.json`);
      while (!existsSync(answer)) {
        if (ctx.signal.aborted) return { text: "aborted", isError: true };
        await new Promise((r) => setTimeout(r, 300));
      }
      return JSON.parse(readFileSync(answer, "utf8")) as ToolOutput;
    },
  };
}

export const pleModule: Module = {
  name: "ple",
  tools(_config: AppConfig) {
    const dir = process.env.CHATCLI_PLE_DIR;
    if (!dir) return [];
    return [
      pleTool(dir, "ple_system_info", "Thông tin máy Windows đang kết nối: hostname, hệ điều hành, thư mục được phép.", z.object({})),
      pleTool(
        dir,
        "ple_start_process",
        "Chạy lệnh trên máy Windows qua PowerShell (hoặc cmd, bash, python). Trả về session và output ban đầu.",
        z.object({
          command: z.string().min(1),
          shell: z.enum(["powershell.exe", "cmd.exe", "bash.exe", "python", "node"]).optional(),
          waitMs: z.number().int().min(0).max(5000).optional(),
        }),
      ),
      pleTool(
        dir,
        "ple_read_process_output",
        "Đọc output và exit code của một session đã chạy bằng ple_start_process.",
        z.object({ sessionId: z.string().min(1), waitMs: z.number().int().min(0).max(5000).optional() }),
      ),
      pleTool(dir, "ple_list_directory", "Liệt kê thư mục trên máy Windows.", z.object({ path: z.string().min(1) })),
      pleTool(dir, "ple_read_file", "Đọc file trên máy Windows.", z.object({ path: z.string().min(1) })),
    ];
  },
};
