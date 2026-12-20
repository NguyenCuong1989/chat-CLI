import { z } from "zod";
import type { Module, Tool } from "../../kernel/index.js";

/** Lets the model see the whole system: every module and every tool the kernel loaded. */
const listCapabilities: Tool<z.ZodObject<{}>> = {
  name: "list_capabilities",
  description:
    "Liệt kê toàn bộ năng lực của hệ thống: mỗi module và mỗi tool, kèm mô tả. Gọi trước khi lập kế hoạch.",
  input: z.object({}),
  async run(_input, ctx) {
    const entries = ctx.capabilities?.() ?? [];
    const byModule = new Map<string, { name: string; description: string }[]>();
    for (const e of entries) {
      const list = byModule.get(e.module) ?? [];
      list.push({ name: e.name, description: e.description });
      byModule.set(e.module, list);
    }
    const lines = [...byModule.entries()].map(
      ([mod, tools]) => `module ${mod} (${tools.length} tool):\n` + tools.map((t) => `  - ${t.name}: ${t.description}`).join("\n"),
    );
    return { text: lines.join("\n\n") || "(không có năng lực)", isError: false };
  },
};

export const systemModule: Module = {
  name: "system",
  tools: () => [listCapabilities],
};
