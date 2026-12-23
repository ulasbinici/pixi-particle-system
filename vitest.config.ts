import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: [
      "packages/particles/src/**/*.test.ts",
      "packages/editor/src/**/*.test.ts",
    ],
  },
});
