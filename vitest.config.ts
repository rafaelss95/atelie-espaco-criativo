import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    exclude: ["**/dist/**", "**/node_modules/**", "site/**"],
    coverage: {
      include: ["source/**/*.ts"],
      provider: "v8",
      reporter: ["text"],
      thresholds: {
        branches: 90,
        functions: 90,
        lines: 90,
        statements: 90,
      },
    },
  },
});
