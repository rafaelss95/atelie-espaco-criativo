# Coding standards

These rules apply to every change in this repository.

## Language

Write code, docs, commits, and logs in American English.

Use `color`, not `colour`. Use `center`, not `centre`. Use `gray`, not `grey`. Use `-ize`, not `-ise`. Use `behavior`, not `behaviour`. Use `canceled`, not `cancelled`. Use `catalog`, not `catalogue`. Use `favorite`, not `favourite`. Use `license`, not `licence`.

Do not abbreviate names. Write `configuration`, not `config`. The allowed abbreviations are `alt`, `css`, `faq`, `href`, `html`, `id`, `json`, `og`, `src`, and `url`.

Do not use an em dash in prose. Do not use a semicolon in prose. Use a period or a comma and start a new sentence when you need a break.

Interface copy lives in `source/copy.ts` and may be Portuguese. Store-managed content such as catalog labels, feedback, prices, coupon terms, and promotion rules comes from the D1 API. Public route files in `src/pages` and public URL parameters such as `?genero=` stay Portuguese. Identifiers, comments, test titles, and docs stay in American English.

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

Style elements with classes or element selectors. Do not style an id selector or an inline style.

Use CSS variables for colors and the font.

Do not use Astro `:global` escapes by default. The source lint allows only documented selector families that cross a component or runtime boundary. Move all other styles to the component that owns the markup.

The remaining approved escapes have these boundaries:

- `.cart-*` and `[data-cart-fly]`: cart rows, price fragments, edge controls, and the fly animation are created or filled by `shop.ts`.
- `.fixed-tip`: this element is created by runtime code after Astro has rendered the page.
- `.float-field`: the input is rendered through a component slot.
- `:root` and `[data-*]`: these selectors represent document-level state or runtime state rather than component-owned markup.

Each new exception must identify the runtime or component boundary that prevents a local selector. A shared visual style is not, by itself, a reason to add `:global`.

Use `rem` for lengths, including borders. Do not use `px` or `em`.

Use one font family throughout the site. Choose animation behavior by interaction and respect reduced-motion preferences.

Define `@keyframes` for every animation name. Keep the named sequences that animate the illustrated actions in the process steps.

Use `cursor: not-allowed` on `button:disabled` and `[aria-disabled="true"]`.

## Sorting

Sort JSON keys, enum members, `type` fields, `.gitignore` entries, and the marked lists in `README.md`.

`package-lock.json` is generated and is not sorted by hand.

`npm run check:sorted` enforces that order. Oxfmt sorts imports.

## Shop

Name files, folders, and images in English. Keep the route files in `src/pages` in Portuguese.

Do not use a retired Pages host. The WhatsApp number lives in `source/store.ts`.

Do not keep draft experiments in the repository.

Link the missing page to `/catalogo`.

Serve `public/favicon.ico`.

Image file names do not contain `atelie`. The share image is `open-graph.png`.

The side button opens the cart and stays centered on the right edge. It does not cover the top button, WhatsApp, or the catalog button. Its icon lifts on hover and focus, using only transform and opacity for 0.2s. Adding an item bumps the icon and the counter. The click box stays still.

Keep the cart, theme, catalog filters, product customization, and page scripts working across route navigation. Avoid a theme flash.

Controls that expose a tooltip use `pointer-events: none` on the tooltip layer. Keep the hover target under the pointer while the tooltip is visible.

An FAQ item reacts to hover and keyboard focus. `prefers-reduced-motion` disables nonessential motion.

The catalog filter is stored in the Portuguese `filtro` query parameter and restored on page load.

Product data, category records, feedback, coupons, promotion rules, and shipping postal regions come from the D1-backed Worker API. Their records do not live in application source.

## Checks

`npm run check` runs oxlint, oxfmt, the TypeScript compiler, the sort check, the source rules, the tests, and the commit subject check.

Run `npm run verify` before handing off a change. It runs the full project checks and the Playwright browser suite. For a reported UI regression, add a Playwright test that reproduces the behavior and keep it in the browser suite. After changing visible layout or interaction, inspect the affected page in a browser at the relevant viewport and theme. Check both themes when the changed styles are shared. Review the browser console and the final diff. Do not ask the user to verify routine fixes. If a browser check cannot run, report the blocker and do not claim visual verification.

CI runs the Playwright suite with `npm run test:browser`.

GitHub Actions skips a draft pull request. A workflow that listens to `pull_request` uses `opened`, `synchronize`, `reopened`, and `ready_for_review`. Each job checks `github.event.pull_request.draft == false`, so the run starts when the pull request leaves draft. A push to `main` still runs. Concurrency cancels the older run for that pull request.

Oxlint sets `correctness`, `suspicious`, `perf`, `pedantic`, and `style` to error. The plugins are `eslint`, `typescript`, `unicorn`, `import`, `oxc`, `vitest`, and `jest`. A rule set to `off` has a comment that says why. `no-magic-numbers` ignores only `0`, `1`, and `-1`, array indexes, enum values, and the initializer of a named `const`. Every other number is a named constant. The check fails when a recommended category or plugin is off, or when a rule is off without that comment.

Use `test`, not `it`, for a test case.

Vitest fails when coverage of `source` is under 90%.

Keep nesting at most 3 levels. That covers JavaScript blocks, nested callbacks, CSS selectors, and folders below a root such as `src`.

Name variables, functions, methods, properties, and classes in the positive. Invert the condition instead of using a negative name.

Playwright tests use `getByRole`, `getByLabel`, and `getByText`. Drive the page with clicks, keys, dragging, and hover. A test may read `getAnimations()`, `getComputedStyle()`, `scrollWidth`, `clientWidth`, or `getBoundingClientRect()` to check motion or layout. It may not use that read to click, dispatch an event, or change state.

On a narrow screen the header is one row, at most 5rem tall. The logo and studio name sit on the left. The menu, theme switch, cart, Shopee, and WhatsApp sit on the right in that order, centered vertically. The @ handle hides when the row needs the room. Those controls stay visible, do not wrap, and do not overlap. The theme switch has no extra box around its track. Its accessible name stays available on every screen. The hero stays inside the viewport. The side cart, the WhatsApp button, and the catalog button do not cover that hero. A floating control sits above the footer. Its label opens only for a fine pointer that can hover, and a tap keeps the control the same width.

The cart edge rides the left side of the cart panel. Opening and closing share `--cart-slide-duration` and `--cart-slide-easing` on the same transform. The closing state stays until that transform transition ends.

CSS, including a `<style>` block, keeps one blank line between sibling rules and at-rules. The first rule in a block has none before it. Two blank lines in a row are not allowed. This does not apply to HTML. Oxfmt ignores `*.css` and `*.astro`. Astro files are formatted by Prettier through `scripts/format-astro.ts`, which then removes blank lines from the markup. `npm run format:check` fails when an Astro file is not in that shape.

Object keys are alphabetical. Oxlint `sort-keys` fails when they are not. Custom properties in a style rule are alphabetical by name. A later duplicate keeps its place because it wins the cascade. Other properties in the same rule are alphabetical only while that order leaves the computed style the same. A shorthand stays before the longhand that follows it, and a repeated property keeps its place.

A chain of `===` tests on one value is a `switch` with a `case` for every value and no `default`. Sequential `if` tests that exclude each other on the same value use `else if`, after any leading guard that returns, throws, continues, or breaks.

A numeric constant is named for what it measures. A duration or a size includes the unit, such as `IN_MILLISECONDS`, `IN_SECONDS`, `IN_PIXELS`, or `IN_PERCENT`. Two concepts that share a value still get two constants. A name such as `numberThree`, `three`, or `value3` fails the check.

A function, method, arrow, callback, and test body has no blank line inside it. A blank line between top-level functions stays. `npm run format` strips those inner lines after Oxfmt and Prettier, and `format:check` fails if they come back.

A function returns `null` for an absent value. It does not return or assign `undefined`. Object types are named `type` aliases, not inline `{ ... }` and not `interface`. Consecutive `const` declarations have no blank line between them.

An internal `href` starts with `/`. External links stay absolute. A `href` has no `#`, except the skip link `href="#content"`.

An element has an `id` only when it is the skip link target `content`, or when a `for`, `aria-controls`, `aria-labelledby`, `aria-describedby`, or `aria-errormessage` attribute points at it. Every other hook is `data-part`. Scripts find it with `querySelector`.

Represent interactive state with data attributes, such as `data-open` or `data-tone`, not an `is-` or `has-` class. Base and variant classes may be combined when that improves component styling.

## Automated conventions

These checks complement the prose rules above. They run in `npm run check:source`, `npm run lint`, or both.

| Convention                                                                            | Tool                                                                                |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Allowed abbreviations in identifiers and markup                                       | `source/checks/abbreviation-rules.ts` and oxlint `id-denylist` in `.oxlintrc.json`  |
| Boolean names start with `is`, `has`, `can`, or `should`                              | `source/checks/boolean-prefix-rules.ts`                                             |
| Time constants use an `_IN_MILLISECONDS` suffix                                       | `source/checks/timing-naming-rules.ts`                                              |
| Semantic `--color-*` tokens and control borders through `var(--color-control-border)` | `source/checks/color-token-rules.ts`                                                |
| Breakpoints use `--small-screen`, `--medium-screen`, and `--large-screen`             | `source/checks/breakpoint-rules.ts`                                                 |
| Shopper copy keys are English camelCase                                               | `source/checks/copy-key-rules.ts`                                                   |
| Tracked text files use LF and end with a newline                                      | `scripts/check-line-endings.ts` and `.editorconfig`                                 |
| English identifiers, including `data-part` kebab-case hooks                           | `source/checks/identifier-rules.ts` and `source/checks/product-identifier-rules.ts` |

## Guardrails

| Rule                                                                                                                | Check                                     |
| ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| A disabled control has a reason, and pages pass markup, link, metadata, and size checks                             | `source/checks/accessibility-rules.ts`    |
| Astro `:global` escapes are limited to approved component and runtime boundaries                                    | `source/checks/global-rules.ts`           |
| Literal visible markup text and text-bearing attributes use `source/copy.ts`                                        | `source/checks/markup-rules.ts`           |
| Copy text is not concatenated or interpolated, and uses a parameterized `source/copy.ts` key                        | `source/checks/copy-composition-rules.ts` |
| Every `source/copy.ts` text key has a source reference, including static key maps                                   | `source/checks/copy-reference-rules.ts`   |
| Every disabled button computes cursor not-allowed, including the element under the pointer                          | `site/tests/accessibility.spec.js`        |
| Custom properties in each style rule are alphabetical                                                               | `source/checks/css-order-rules.ts`        |
| Properties are alphabetical only where the order does not change the computed style                                 | `source/checks/css-order-rules.ts`        |
| Equality on one value is a switch without default, and exclusive tests use else if                                  | `source/checks/control-flow-rules.ts`     |
| A numeric constant names its concept and, for a duration or size, its unit                                          | `source/checks/quantity-rules.ts`         |
| A function body has no blank line inside it, and the formatter does not put one back                                | `source/checks/blank-line-rules.ts`       |
| Recommended oxlint categories and plugins stay on, and a rule set to off has a written reason                       | `source/checks/oxlint-rules.ts`           |
| A number other than 0, 1, -1, an array index, an enum value, or a named const initializer is a named constant       | `.oxlintrc.json`                          |
| Accessible Playwright actions                                                                                       | `source/checks/playwright-rules.ts`       |
| Phone layout has no horizontal overflow, no header overlap, no empty control, and touch targets of at least 2.75rem | `site/tests/mobile-layout.spec.js`        |
| A phone header is one row of at most 5rem, with five controls on one vertical center                                | `site/tests/mobile-layout.spec.js`        |
| Floating controls stay above the footer and do not grow on a tap                                                    | `site/tests/mobile-layout.spec.js`        |
| CSS keeps one blank line between sibling rules and at-rules, and Oxfmt does not format those files                  | `source/checks/css-spacing-rules.ts`      |
| Astro files are formatted and `format:check` fails when one is not                                                  | `scripts/format-astro.ts`                 |
| Absent values are `null`, object types are named, and consecutive `const` declarations stay together                | `source/checks/value-rules.ts`            |
| Internal hrefs are root-relative and only the skip link uses `#content`                                             | `source/checks/href-rules.ts`             |
| An id is the skip link target or the target of a label or aria reference, and scripts use querySelector             | `source/checks/identifier-rules.ts`       |
| A state is a data attribute instead of an is- or has- class                                                         | `source/checks/class-rules.ts`            |
| The cart edge shares the panel slide and keeps the closing state until the transition ends                          | `source/checks/cart-motion-rules.ts`      |
| Opening and closing keep the cart edge a constant distance from the panel                                           | `site/tests/cart-motion.spec.js`          |
| The theme switch paints only its track                                                                              | `site/tests/mobile-layout.spec.js`        |
| Saved pictures of the home, the catalog, and a product                                                              | `site/tests/mobile-layout.spec.js`        |
| Every page keeps one phone header row, clear floats, and 2.75rem targets across the listed viewports                | `site/tests/responsive.spec.js`           |
| The float band, the fine-pointer label, and the responsive viewports stay in the source                             | `source/checks/layout-rules.ts`           |
| Floats stay clear of content, questions match their section, and the bow and handle stay inside                     | `source/checks/layout-rules.ts`           |

## Dependencies and commits

Pin every direct dependency to an exact version in `package.json`. Commit `package-lock.json`.

Commit subjects follow Conventional Commits. Allowed types are listed in the README.
