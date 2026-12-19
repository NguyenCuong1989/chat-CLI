import { z } from "zod";
import type { AppConfig } from "../config.js";
import type { Module, Tool, ToolContext, ToolOutput } from "./module.js";

export interface ToolSchema {
  name: string;
  description: string;
  input_schema: Record<string, unknown>;
}

export interface Kernel {
  readonly tools: ReadonlyMap<string, Tool>;
  schemas(): ToolSchema[];
  call(name: string, rawInput: unknown, ctx: ToolContext): Promise<ToolOutput>;
}

/**
 * Loads every module once, indexes the tools they declare and builds the
 * model-facing schemas from those declarations. Nothing here knows about a
 * specific tool or CLI.
 */
export function createKernel(modules: readonly Module[], config: AppConfig): Kernel {
  const tools = new Map<string, Tool>();
  for (const mod of modules) {
    for (const tool of mod.tools(config)) {
      if (tools.has(tool.name)) {
        throw new Error(`duplicate tool name "${tool.name}" (module ${mod.name})`);
      }
      tools.set(tool.name, tool);
    }
  }

  return {
    tools,
    schemas() {
      return [...tools.values()].map((tool) => {
        const { $schema: _ignored, ...schema } = z.toJSONSchema(tool.input) as Record<string, unknown>;
        return { name: tool.name, description: tool.description, input_schema: schema };
      });
    },
    async call(name, rawInput, ctx) {
      const tool = tools.get(name);
      if (!tool) return { text: `unknown tool: ${name}`, isError: true };
      const parsed = tool.input.safeParse(rawInput ?? {});
      if (!parsed.success) {
        return { text: `invalid input for ${name}: ${parsed.error.message}`, isError: true };
      }
      return tool.run(parsed.data, ctx);
    },
  };
}
