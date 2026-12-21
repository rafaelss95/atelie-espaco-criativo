# Coding standards

These rules apply to every change in this repository. They are the rules no tool checks, so a reviewer looks for them by hand. The rules that tools enforce are linked under [Automatic rules](#automatic-rules).

The [coding standards of the toolkit](https://github.com/rafaelss95/toolkit/blob/main/docs/coding-standards.md) apply here as well. This file adds the rules of the shop.

## Copy

Text shown to shoppers is Brazilian Portuguese and lives in `source/copy.ts`. Everything else is American English.

## Style sheets

The site uses one font, read from a CSS variable.

Every button presses with the same animation.

## Verification

Run `pnpm run check` before handing off a change.

## Dependencies

Install with pnpm and commit `pnpm-lock.yaml`.

## Automatic rules

Tools enforce every other rule. The [toolkit](https://github.com/rafaelss95/toolkit) holds them, and these files bring them into the repository.

<!-- sort:automatic-rules -->

- [Testing in the toolkit](https://github.com/rafaelss95/toolkit/blob/main/docs/testing.md) lists every check and the rule it enforces
- [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) runs the checks of the toolkit on each pull request, with the title check and the secret scan
- [`.oxlintrc.json`](../.oxlintrc.json) extends the lint of the toolkit and turns no rule off
- [`.stylelintrc.json`](../.stylelintrc.json) extends the style rules of the toolkit
- [`package.json`](../package.json) runs `toolkit check` and writes the Git hooks with `toolkit hooks`

<!-- /sort:automatic-rules -->
