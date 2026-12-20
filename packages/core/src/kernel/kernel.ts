import { z } from "zod";
import type { AppConfig } from "../config.js";
import type { CapabilityEntry, Module, Tool, ToolContext, ToolOutput } from "./module.js";

export interface ToolSchema {
  name: string;
  description: string;
  input_schema: Record<string, unknown>;
}

export interface Kernel {
  readonly tools: ReadonlyMap<string, Tool>;
  /** Name of the module that declared the tool, for the event log. */
  moduleOf(name: string): string | undefined;
  capabilities(): CapabilityEntry[];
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
  const owners = new Map<string, string>();
  for (const mod of modules) {
    for (const tool of mod.tools(config)) {
      if (tools.has(tool.name)) {
        throw new Error(`duplicate tool name "${tool.name}" (module ${mod.name})`);
      }
      tools.set(tool.name, tool);
      owners.set(tool.name, mod.name);
    }
  }

  const capabilityList = (): CapabilityEntry[] =>
    [...tools.values()].map((tool) => ({ module: owners.get(tool.name) ?? "unknown", name: tool.name, description: tool.description }));

  return {
    tools,
    moduleOf(name) {
      return owners.get(name);
    },
    capabilities() {
      return [...tools.values()].map((tool) => ({
        module: owners.get(tool.name) ?? "unknown",
        name: tool.name,
        description: tool.description,
      }));
    },
    schemas() {
      return [...tools.values()].map((tool) => {
        const { $schema: _ignored, ...schema } = tool.jsonSchema ? {} : (z.toJSONSchema(tool.input) as Record<string, unknown>);
        return { name: tool.name, description: tool.description, input_schema: tool.jsonSchema ?? schema };
      });
    },
    async call(name, rawInput, ctx) {
      const tool = tools.get(name);
      if (!tool) return { text: `unknown tool: ${name}`, isError: true };
      const parsed = tool.input.safeParse(rawInput ?? {});
      if (!parsed.success) {
        return { text: `invalid input for ${name}: ${parsed.error.message}`, isError: true };
      }
      return tool.run(parsed.data, { ...ctx, capabilities: capabilityList });
    },
  };
}
