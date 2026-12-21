import { defineConfig } from 'vitest/config';

const COVERAGE_MINIMUM_IN_PERCENT = 90;

export default defineConfig({
  test: {
    coverage: {
      exclude: [
        'source/brand-lockup-surface.ts',
        'source/button.ts',
        'source/card.ts',
        'source/choice-tone.ts',
        'source/field-action-row.ts',
        'source/icon-size.ts',
        'source/instagram-profile-link-surface.ts',
        'source/section-heading-variant.ts',
        'source/whatsapp-button-layout-type.ts',
      ],
      include: ['source/**/*.ts'],
      provider: 'v8',
      reporter: ['text'],
      thresholds: {
        branches: COVERAGE_MINIMUM_IN_PERCENT,
        functions: COVERAGE_MINIMUM_IN_PERCENT,
        lines: COVERAGE_MINIMUM_IN_PERCENT,
        statements: COVERAGE_MINIMUM_IN_PERCENT,
      },
    },
    exclude: ['**/dist/**', '**/node_modules/**'],
    include: ['tests/**/*.test.ts'],
    sequence: { shuffle: true },
  },
});
