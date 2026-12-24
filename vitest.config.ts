import { defineConfig } from 'vitest/config';

const COVERAGE_MINIMUM_IN_PERCENT = 90;

export default defineConfig({
  test: {
    coverage: {
      exclude: ['source/button.ts', 'source/card.ts'],
      include: ['source/**/*.ts'],
      reporter: ['text'],
      thresholds: {
        branches: COVERAGE_MINIMUM_IN_PERCENT,
        functions: COVERAGE_MINIMUM_IN_PERCENT,
        lines: COVERAGE_MINIMUM_IN_PERCENT,
        statements: COVERAGE_MINIMUM_IN_PERCENT,
      },
    },
    include: ['tests/**/*.test.ts'],
    sequence: { shuffle: true },
  },
});
