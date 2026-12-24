import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import type { AppConfig } from "../../config.js";
import type { Module, Tool } from "../../kernel/index.js";

/** Optional user-written notes about CLIs. The model reads them as plain data. */
export const notesModule: Module = {
  name: "notes",
  tools(config: AppConfig): Tool[] {
    const dir = config.capabilitiesDir;
    return [
      {
        name: "list_capability_notes",
        description: "List the names of available capability notes (markdown files describing CLIs).",
        input: z.object({}),
        async run() {
          const names = (await readdir(dir).catch(() => [] as string[]))
            .filter((f) => f.endsWith(".md"))
            .map((f) => f.slice(0, -3))
            .sort();
          return { text: names.join("\n") || "(no notes)" };
        },
      },
      {
        name: "read_capability_note",
        description: "Read one capability note by name.",
        input: z.object({ name: z.string().regex(/^[\w.-]+$/, "letters, digits, dot, dash, underscore only") }),
        async run(input) {
          const text = await readFile(join(dir, `${input.name}.md`), "utf8").catch(() => null);
          return text === null ? { text: `no note named ${input.name}`, isError: true } : { text };
        },
      },
    ];
  },
};
