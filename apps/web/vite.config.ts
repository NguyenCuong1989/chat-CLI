import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { symbolServerSourceMaps } from "./build/symbol-server-maps";

// `vite build` keeps the default output. `vite build --mode symbols` also writes hidden source maps,
// stamps them with the symbol key, and moves them to symbols/ so they never reach the web server.
export default defineConfig(({ mode }) => {
  const symbols = mode === "symbols";
  return {
    plugins: [
      react(),
      tailwindcss(),
      ...(symbols ? [symbolServerSourceMaps({ mapOutDir: "symbols" })] : []),
    ],
    build: { sourcemap: symbols ? "hidden" : false },
    server: {
      host: "127.0.0.1",
      port: 5173,
      proxy: { "/api": { target: "http://127.0.0.1:8787", changeOrigin: false } },
    },
  };
});
