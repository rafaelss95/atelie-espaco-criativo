# Coding standards

These rules apply to every change in this repository.

## Language

Write code, docs, commits, and logs in English.

Do not abbreviate names. Write `configuration`, not `config`.

Do not use an em dash in prose. Do not use a semicolon in prose. Use a period or a comma and start a new sentence when you need a break.

Shopper-facing copy is the exception. It lives in `source/copy.ts` and may be Portuguese. No other file holds visible text.

## Imports

Import a project file through a `#` subpath declared in `package.json`.

Do not use a relative import.

## Markup

Do not leave a blank line inside HTML markup.

## Comments

Do not write comments in code, style sheets, or markup.

## Types

Use `type`, not `interface`.

Use an `enum` for a fixed set of values. Do not use a union of literals.

Sort enum members and the fields of a `type` alias.

The TypeScript package is 5.9. The checks walk `createSourceFile` from that compiler.

## Style sheets

Style elements with classes. Do not style an element selector, an id selector, or an inline style.

Use CSS variables for colors and the font.

Use `rem` for lengths, including borders. Do not use `px` or `em`.

One font. One button animation.

## Sorting

Sort JSON keys, enum members, `type` fields, `.gitignore` entries, and the marked lists in `README.md`.

`package-lock.json` is generated and is not sorted by hand.

`npm run check:sorted` enforces that order. Oxfmt sorts imports.

## Checks

`npm run check` runs oxlint, oxfmt, the TypeScript compiler, the sort check, the source rules, the tests, and the commit subject check.

Oxlint enables the recommended correctness rules, `typescript/consistent-type-definitions` set to `type`, and `vitest/consistent-test-it` set to `test`.

Use `test`, not `it`, for a test case.

Vitest fails when coverage of `source` is under 90%.

## Dependencies and commits

Pin every direct dependency to an exact version in `package.json`. Commit `package-lock.json`.

Commit subjects follow Conventional Commits. Allowed types are listed in the README.
