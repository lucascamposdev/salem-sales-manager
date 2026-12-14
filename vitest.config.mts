import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@shared": resolve(import.meta.dirname, "src/shared"),
      "@modules": resolve(import.meta.dirname, "src/modules"),
    },
  },
  test: {
    include: ["tests/**/*.test.ts"],
  },
});
