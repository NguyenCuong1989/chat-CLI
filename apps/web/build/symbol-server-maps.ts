import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import type { Plugin, ResolvedConfig } from "vite";

/**
 * Prepares source maps for the Azure Artifacts symbol server (Edge DevTools).
 * For every built .js with a .map, sets `x_microsoft_symbol_client_key` to the lowercase hex SHA-256
 * of that .js file as served, then moves the .map out of the web root so it is never published with the site.
 * Pair this with `build.sourcemap: "hidden"` so the .js carries no sourceMappingURL comment and its hash stays stable.
 */
export function symbolServerSourceMaps(options: { mapOutDir: string }): Plugin {
  let outDir = "";
  let config: ResolvedConfig | undefined;
  return {
    name: "symbol-server-source-maps",
    apply: "build",
    configResolved(resolved) {
      config = resolved;
      outDir = resolve(resolved.root, resolved.build.outDir);
      // Maps from an earlier build carry stale hashes; start each symbols build from an empty folder.
      rmSync(resolve(resolved.root, options.mapOutDir), { recursive: true, force: true });
    },
    closeBundle() {
      if (!config) return;
      const mapOut = resolve(config.root, options.mapOutDir);
      for (const jsFile of listFiles(outDir).filter((f) => f.endsWith(".js"))) {
        const mapFile = `${jsFile}.map`;
        if (!isFile(mapFile)) continue;
        const key = createHash("sha256").update(readFileSync(jsFile)).digest("hex");
        const map = JSON.parse(readFileSync(mapFile, "utf8")) as Record<string, unknown>;
        map.x_microsoft_symbol_client_key = key;
        writeFileSync(mapFile, JSON.stringify(map));
        const target = join(mapOut, relative(outDir, mapFile));
        mkdirSync(dirname(target), { recursive: true });
        renameSync(mapFile, target);
      }
      config.logger.info(`symbol server: source maps moved to ${options.mapOutDir}`);
    },
  };
}

function listFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return isDir(full) ? listFiles(full) : [full];
  });
}

const isDir = (p: string) => statSync(p).isDirectory();
const isFile = (p: string) => {
  try {
    return statSync(p).isFile();
  } catch {
    return false;
  }
};
