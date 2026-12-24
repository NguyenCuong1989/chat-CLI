import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadConfig } from "../src/config.js";
import { createKernel, type ToolContext } from "../src/kernel/index.js";
import { defaultModules } from "../src/modules/index.js";

function setup() {
  const dir = mkdtempSync(join(tmpdir(), "chatcli-tools-"));
  const config = loadConfig({ CHATCLI_ROOT: dir, CHATCLI_WORKSPACE: dir, CHATCLI_DATA: dir });
  const kernel = createKernel(defaultModules, config);
  const ctx: ToolContext = { workspace: dir, signal: new AbortController().signal, emit: () => {} };
  return { dir, kernel, ctx };
}

describe("kernel", () => {
  it("builds model-facing schemas from module declarations", () => {
    const { kernel } = setup();
    const names = kernel.schemas().map((s) => s.name);
    expect(names).toEqual(expect.arrayContaining(["read_file", "write_file", "edit_file", "list_dir", "update_plan"]));
    expect(names).toContain("list_capability_notes");
    const shell = process.platform === "win32" ? "run_powershell" : "run_bash";
    expect(names).toContain(shell);
    for (const s of kernel.schemas()) expect(s.input_schema).not.toHaveProperty("$schema");
  });
});

describe("filesystem tools", () => {
  it("writes, reads with line numbers, edits and lists", async () => {
    const { kernel, ctx } = setup();
    await kernel.call("write_file", { path: "a/b.txt", content: "one\ntwo\n" }, ctx);
    expect(readFileSync(join(ctx.workspace, "a/b.txt"), "utf8")).toBe("one\ntwo\n");

    const read = await kernel.call("read_file", { path: "a/b.txt" }, ctx);
    expect(read.text).toContain("1\tone");

    const edit = await kernel.call("edit_file", { path: "a/b.txt", old_string: "two", new_string: "2" }, ctx);
    expect(edit.isError).toBeFalsy();
    expect(readFileSync(join(ctx.workspace, "a/b.txt"), "utf8")).toContain("2");

    const ambiguous = await kernel.call("edit_file", { path: "a/b.txt", old_string: "\n", new_string: " " }, ctx);
    expect(ambiguous.isError).toBe(true);

    const listed = await kernel.call("list_dir", { path: "." }, ctx);
    expect(listed.text).toContain("a/");
  });
});

describe("shell tool", () => {
  it.skipIf(process.platform === "win32")("runs bash and returns exit code and output", async () => {
    const { kernel, ctx } = setup();
    const out = await kernel.call("run_bash", { command: "echo hi && exit 3" }, ctx);
    expect(out.text).toContain("exit_code: 3");
    expect(out.text).toContain("hi");
    expect(out.isError).toBe(true);
  });

  it.skipIf(process.platform === "win32")("kills a command that exceeds its timeout", async () => {
    const { kernel, ctx } = setup();
    const out = await kernel.call("run_bash", { command: "sleep 5", timeout_s: 0.3 }, ctx);
    expect(out.text).toContain("timed out");
    expect(out.isError).toBe(true);
  });
});

describe("notes and plan", () => {
  it("reads a capability note and rejects path traversal in its name", async () => {
    const { kernel, ctx, dir } = setup();
    writeFileSync(join(dir, "capabilities.md"), "placeholder");
    const config = loadConfig({ CHATCLI_ROOT: dir });
    expect(config.capabilitiesDir).toBe(join(dir, "capabilities"));
    const bad = await kernel.call("read_capability_note", { name: "../secret" }, ctx);
    expect(bad.isError).toBe(true);
  });

  it("emits a plan_update event when the plan changes", async () => {
    const { kernel, dir } = setup();
    const seen: unknown[] = [];
    const ctx: ToolContext = {
      workspace: dir,
      signal: new AbortController().signal,
      emit: (e) => seen.push(e),
    };
    const res = await kernel.call(
      "update_plan",
      { items: [{ id: "1", text: "check doctor", status: "done" }, { id: "2", text: "plan", status: "pending" }] },
      ctx,
    );
    expect(res.text).toBe("plan saved: 1/2 done");
    expect(seen).toEqual([expect.objectContaining({ type: "plan_update" })]);
  });
});
