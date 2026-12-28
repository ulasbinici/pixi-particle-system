import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "pixi-particle-graph": fileURLToPath(new URL("./packages/particles/src/index.ts", import.meta.url)),
    },
  },
  test: {
    include: [
      "packages/particles/src/**/*.test.ts",
      "apps/editor/src/**/*.test.ts",
    ],
  },
});
