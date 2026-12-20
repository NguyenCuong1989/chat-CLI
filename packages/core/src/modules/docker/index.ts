import { z } from "zod";
import type { Module, Tool, ToolContext, ToolOutput } from "../../kernel/index.js";
import type { RemoteConsole } from "../console/index.js";

/**
 * Read-only checks on Docker Model Runner. The model names a check; it never sends a command.
 * Each command is fixed here, so no write or delete command can reach the remote machine.
 */
const READ_CHECKS = {
  version: "docker version",
  info: "docker info",
  model_version: "docker model version",
  model_status: "docker model status",
  model_list: "docker model list",
  model_ps: "docker model ps",
  model_df: "docker model df",
} as const;

type ReadCheck = keyof typeof READ_CHECKS;
const CHECK_NAMES = ["version", "info", "model_version", "model_status", "model_list", "model_ps", "model_df", "smoke"] as const;

/** Model names look like `ai/smollm2` or `ai/smollm2:latest`. Leading dashes are refused so a name cannot read as a flag. */
const MODEL_NAME = /^[A-Za-z0-9_][\w./:-]{0,119}$/;

const SMOKE_TIMEOUT_MS = 120_000;
const SCAN_TIMEOUT_MS = 60_000;
const OUTPUT_LIMIT = 8_000;

const scanInput = z.object({
  check: z.enum(CHECK_NAMES).describe(
    "Tên kiểm tra. Các giá trị đọc-only: version, info, model_version, model_status, model_list, model_ps, model_df. 'smoke' chạy một lời chào ngắn bằng model đã có sẵn.",
  ),
  model: z
    .string()
    .regex(MODEL_NAME)
    .optional()
    .describe("Bắt buộc khi check = smoke. Phải là một tên có trong kết quả model_list."),
});

interface ScanResult {
  check: string;
  exit_code: number | null;
  output: string;
}

function clip(text: string): string {
  return text.length > OUTPUT_LIMIT ? `${text.slice(0, OUTPUT_LIMIT)}\n...[cắt bớt ${text.length - OUTPUT_LIMIT} ký tự]` : text;
}

/** Splits `docker model list` output into its first column (the model name), skipping the header. */
function modelNamesFrom(listOutput: string): string[] {
  return listOutput
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.trim().split(/\s+/)[0] ?? "")
    .filter((name) => name.length > 0);
}

function isListed(model: string, names: string[]): boolean {
  return names.includes(model) || names.includes(`${model}:latest`);
}

function reply(result: ScanResult, isError: boolean): ToolOutput {
  return { text: JSON.stringify(result, null, 2), isError, exitCode: result.exit_code };
}

async function runRead(remote: RemoteConsole, command: string, ctx: ToolContext, timeoutMs: number): Promise<ScanResult> {
  const out = await remote.run({ shell: "cmd", command, timeoutMs, signal: ctx.signal });
  return { check: command, exit_code: out.exitCode ?? null, output: clip(out.text) };
}

async function runSmoke(remote: RemoteConsole, model: string | undefined, ctx: ToolContext): Promise<ToolOutput> {
  if (!model) return reply({ check: "smoke", exit_code: null, output: "Thiếu tham số model cho check smoke." }, true);
  // The model must already be on the machine: list first, then refuse any name that is not in that list.
  const list = await runRead(remote, READ_CHECKS.model_list, ctx, SCAN_TIMEOUT_MS);
  if (list.exit_code !== 0) return reply({ check: "smoke", exit_code: list.exit_code, output: list.output }, true);
  if (!isListed(model, modelNamesFrom(list.output))) {
    return reply({ check: "smoke", exit_code: null, output: `model ${model} không có trong docker model list.` }, true);
  }
  const started = Date.now();
  const out = await remote.run({
    shell: "cmd",
    command: `docker model run ${model} "ping"`,
    timeoutMs: SMOKE_TIMEOUT_MS,
    signal: ctx.signal,
  });
  const elapsed_ms = Date.now() - started;
  const body = { check: "smoke", model, exit_code: out.exitCode ?? null, elapsed_ms, output: clip(out.text) };
  return { text: JSON.stringify(body, null, 2), isError: out.isError ?? false, exitCode: out.exitCode ?? null };
}

/** Docker checks on a remote machine. Only exists when a remote console is connected. */
export function dockerModule(remote: RemoteConsole): Module {
  const dockerScan: Tool<typeof scanInput> = {
    name: "docker_scan",
    description:
      "Kiểm tra Docker Model Runner trên máy điều khiển từ xa. Chỉ đọc: chọn tên kiểm tra trong danh sách, không nhận lệnh tự do. " +
      "Trả về JSON gồm check, exit_code và output. Nếu có lỗi thì isError = true.",
    input: scanInput,
    async run(input, ctx) {
      if (input.check === "smoke") return runSmoke(remote, input.model, ctx);
      const command = READ_CHECKS[input.check as ReadCheck];
      const result = await runRead(remote, command, ctx, SCAN_TIMEOUT_MS);
      return reply({ ...result, check: input.check }, result.exit_code !== 0);
    },
  };
  return { name: "docker", tools: () => [dockerScan] };
}
