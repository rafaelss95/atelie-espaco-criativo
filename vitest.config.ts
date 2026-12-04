import { defineConfig } from "vitest/config";

const COVERAGE_MINIMUM_IN_PERCENT = 90;
const COVERAGE_BRANCH_MINIMUM_IN_PERCENT = 89;

export default defineConfig({
  test: {
    coverage: {
      exclude: [
        "source/button-layout.ts",
        "source/icon-button.ts",
        "source/paper-action-row.ts",
        "source/paper-letter-choices.ts",
        "source/paper-link-surface.ts",
        "source/personalization-preview-art.ts",
        "source/product-page-content.ts",
        "source/shop-offer-price.ts",
        "source/theme-preview-colors.ts",
      ],
      include: ["source/**/*.ts"],
      provider: "v8",
      reporter: ["text"],
      thresholds: {
        branches: COVERAGE_BRANCH_MINIMUM_IN_PERCENT,
        functions: COVERAGE_MINIMUM_IN_PERCENT,
        lines: COVERAGE_MINIMUM_IN_PERCENT,
        statements: COVERAGE_MINIMUM_IN_PERCENT,
      },
    },
    exclude: ["**/dist/**", "**/node_modules/**", "site/**"],
  },
});
