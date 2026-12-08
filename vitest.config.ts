import { defineConfig } from "vitest/config";

const COVERAGE_MINIMUM_IN_PERCENT = 90;
const COVERAGE_BRANCH_MINIMUM_IN_PERCENT = 89;

export default defineConfig({
  test: {
    coverage: {
      exclude: [
        "source/brand-lockup-surface.ts",
        "source/button-layout.ts",
        "source/button.ts",
        "source/card.ts",
        "source/field-action-row.ts",
        "source/heading-level.ts",
        "source/home-highlights.ts",
        "source/icon-button.ts",
        "source/icon-size.ts",
        "source/instagram-profile-link-surface.ts",
        "source/paper-action-row.ts",
        "source/paper-letter-choices.ts",
        "source/paper-link-surface.ts",
        "source/personalization-preview-art.ts",
        "source/product-page-content.ts",
        "source/section-heading-variant.ts",
        "source/shop-offer-price.ts",
        "source/theme-preview-colors.ts",
        "source/whatsapp-button-layout-type.ts",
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
