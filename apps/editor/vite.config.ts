import { fileURLToPath } from "node:url";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";

export default defineConfig({
  base: process.env.GITHUB_PAGES === "true" ? "/pixi-particle-system/editor/" : "/",
  plugins: [svelte()],
  resolve: {
    alias: {
      "pixi-particle-graph": fileURLToPath(new URL("../../packages/particles/src/index.ts", import.meta.url)),
    },
  },
  server: {
    port: 5174,
  },
});
