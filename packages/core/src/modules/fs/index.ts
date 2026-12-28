import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { dirname, isAbsolute, resolve } from "node:path";
import { z } from "zod";
import type { AppConfig } from "../../config.js";
import type { Module, Tool, ToolContext } from "../../kernel/index.js";

const resolvePath = (ctx: ToolContext, p: string): string =>
  isAbsolute(p) ? p : resolve(ctx.workspace, p);

const readFileTool = (config: AppConfig): Tool => ({
  name: "read_file",
  description: "Read a text file. Use offset and limit (in lines) for large files.",
  input: z.object({
    path: z.string(),
    offset: z.number().int().min(1).optional(),
    limit: z.number().int().min(1).optional(),
  }),
  async run(input, ctx) {
    const text = await readFile(resolvePath(ctx, input.path), "utf8");
    const lines = text.split(/\r?\n/);
    const start = (input.offset ?? 1) - 1;
    const slice = lines.slice(start, input.limit ? start + input.limit : undefined);
    const body = slice.map((line, i) => `${start + i + 1}\t${line}`).join("\n");
    return { text: body.slice(0, config.outputLimit) || "(empty)" };
  },
});

const writeFileTool: Tool = {
  name: "write_file",
  description: "Create or overwrite a file with the given content. Parent folders are created.",
  input: z.object({ path: z.string(), content: z.string() }),
  async run(input, ctx) {
    const full = resolvePath(ctx, input.path);
    await mkdir(dirname(full), { recursive: true });
    await writeFile(full, input.content, "utf8");
    return { text: `wrote ${Buffer.byteLength(input.content, "utf8")} bytes to ${full}` };
  },
};

const editFileTool: Tool = {
  name: "edit_file",
  description:
    "Replace old_string with new_string in a file. old_string must match exactly once unless replace_all is true.",
  input: z.object({
    path: z.string(),
    old_string: z.string().min(1),
    new_string: z.string(),
    replace_all: z.boolean().optional(),
  }),
  async run(input, ctx) {
    const full = resolvePath(ctx, input.path);
    const text = await readFile(full, "utf8");
    const count = text.split(input.old_string).length - 1;
    if (count === 0) return { text: "old_string not found", isError: true };
    if (count > 1 && !input.replace_all) {
      return { text: `old_string matches ${count} times; set replace_all or add context`, isError: true };
    }
    const next = input.replace_all
      ? text.split(input.old_string).join(input.new_string)
      : text.replace(input.old_string, () => input.new_string);
    await writeFile(full, next, "utf8");
    return { text: `edited ${full} (${count} replacement${count > 1 ? "s" : ""})` };
  },
};

const listDirTool: Tool = {
  name: "list_dir",
  description: "List the entries of a folder, marking folders with a trailing slash.",
  input: z.object({ path: z.string().optional() }),
  async run(input, ctx) {
    const full = resolvePath(ctx, input.path ?? ".");
    const entries = await readdir(full);
    const rows = await Promise.all(
      entries.map(async (name) => ((await stat(resolve(full, name))).isDirectory() ? `${name}/` : name)),
    );
    return { text: rows.sort().join("\n") || "(empty)" };
  },
};

export const fsModule: Module = {
  name: "fs",
  tools: (config) => [readFileTool(config), writeFileTool, editFileTool, listDirTool],
};
