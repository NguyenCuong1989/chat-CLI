import { spawn } from "node:child_process";
import type { ToolContext, ToolOutput } from "../../kernel/index.js";

export interface ExecOptions {
  file: string;
  args: string[];
  cwd: string;
  timeoutMs: number;
  outputLimit: number;
  ctx: ToolContext;
}

/** Runs one command as an independent process. Output streams to the event bus. */
export function execCommand(opts: ExecOptions): Promise<ToolOutput> {
  const started = Date.now();
  return new Promise((resolve) => {
    const child = spawn(opts.file, opts.args, {
      cwd: opts.cwd,
      windowsHide: true,
      detached: process.platform !== "win32",
      stdio: ["ignore", "pipe", "pipe"],
    });

    const captured = { stdout: "", stderr: "", truncated: false };
    const collect = (stream: "stdout" | "stderr") => (buf: Buffer) => {
      const chunk = buf.toString("utf8");
      opts.ctx.emit({ type: "tool_output", stream, chunk });
      if (captured[stream].length < opts.outputLimit) {
        captured[stream] += chunk.slice(0, opts.outputLimit - captured[stream].length);
      } else {
        captured.truncated = true;
      }
    };
    child.stdout.on("data", collect("stdout"));
    child.stderr.on("data", collect("stderr"));

    let timedOut = false;
    const killTree = () => killProcessTree(child.pid);
    const timer = setTimeout(() => {
      timedOut = true;
      killTree();
    }, opts.timeoutMs);
    const onAbort = () => killTree();
    opts.ctx.signal.addEventListener("abort", onAbort, { once: true });

    const finish = (out: ToolOutput) => {
      clearTimeout(timer);
      opts.ctx.signal.removeEventListener("abort", onAbort);
      resolve(out);
    };

    child.on("error", (err) => {
      finish({ text: `failed to start: ${err.message}`, isError: true, exitCode: null });
    });

    child.on("close", (code) => {
      const durationMs = Date.now() - started;
      const parts = [`exit_code: ${code}`, `duration_ms: ${durationMs}`];
      if (timedOut) parts.push(`timed out after ${opts.timeoutMs / 1000}s`);
      if (opts.ctx.signal.aborted) parts.push("aborted");
      if (captured.stdout) parts.push(`stdout:\n${captured.stdout}`);
      if (captured.stderr) parts.push(`stderr:\n${captured.stderr}`);
      if (captured.truncated) parts.push(`[output truncated at ${opts.outputLimit} chars per stream]`);
      finish({
        text: parts.join("\n"),
        isError: timedOut || (code !== 0 && code !== null),
        exitCode: code,
      });
    });
  });
}

function killProcessTree(pid: number | undefined): void {
  if (!pid) return;
  try {
    if (process.platform === "win32") {
      spawn("taskkill", ["/pid", String(pid), "/T", "/F"], { windowsHide: true, stdio: "ignore" });
    } else {
      process.kill(-pid, "SIGKILL");
    }
  } catch {
    // The process already exited.
  }
}
