import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";

export default defineConfig({
  base: process.env.GITHUB_PAGES === "true" ? "/pixi-particle-system/editor/" : "/",
  plugins: [svelte()],
  server: {
    port: 5174,
  },
});
