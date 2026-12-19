import { z } from "zod";
import type { Module, Tool } from "../../kernel/index.js";

const planTool: Tool = {
  name: "update_plan",
  description:
    "Record the sub-tasks for the current goal with their status. Call it again whenever a status changes. Replaces the previous list.",
  input: z.object({
    items: z
      .array(
        z.object({
          id: z.string(),
          text: z.string(),
          status: z.enum(["pending", "in_progress", "done"]),
        }),
      )
      .max(50),
  }),
  async run(input, ctx) {
    ctx.emit({ type: "plan_update", items: input.items });
    const done = input.items.filter((i: { status: string }) => i.status === "done").length;
    return { text: `plan saved: ${done}/${input.items.length} done` };
  },
};

export const planModule: Module = {
  name: "plan",
  tools: () => [planTool],
};
