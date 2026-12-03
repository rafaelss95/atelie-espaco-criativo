import { defineConfig } from "vitest/config";
import { numberNinety } from "#source/numbers.ts";

export default defineConfig({
  test: {
    exclude: ["**/dist/**", "**/node_modules/**", "site/**"],
    coverage: {
      include: ["source/**/*.ts"],
      provider: "v8",
      reporter: ["text"],
      thresholds: {
        branches: numberNinety,
        functions: numberNinety,
        lines: numberNinety,
        statements: numberNinety,
      },
    },
  },
});
