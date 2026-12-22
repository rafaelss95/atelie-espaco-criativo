# Coding standards

These rules apply to every change in this repository. They are the rules no tool checks, so a reviewer looks for them by hand. The rules that tools enforce are linked under [Automatic rules](#automatic-rules).

The [coding standards of the toolkit](https://github.com/rafaelss95/toolkit/blob/main/docs/coding-standards.md) apply here as well. This file adds the rules of the shop.

## Copy

Text shown to shoppers is Brazilian Portuguese and lives in `source/copy.ts`. Everything else is American English.

Store-managed content such as catalog labels, feedback, prices, coupon terms, and promotion rules comes from the D1 API. Public route files in `src/pages` and public URL parameters such as `?genero=` stay Portuguese.

## Style sheets

The whole site uses one font family.

## Shop

Name files, folders, and images in English. Keep the route files in `src/pages` in Portuguese.

Do not use a retired Pages host. The WhatsApp number lives in `source/store.ts`.

Do not keep draft experiments in the repository.

The Worker sends every page address that does not exist to the home page. The API and the files keep answering `404`.

The party products are closed while the store sells only school labels. The Worker sends the catalog and the product pages to the home page, and no page links to them. Set `PARTY_PRODUCTS_OPEN` to `true` in `wrangler.jsonc` to open those addresses again, then link them from the navigation and the home page. Their records stay in D1.

The cart buttons show on the catalog and product pages. Elsewhere they show only while the cart holds an item.

Each school label has its own address under `/etiquetas`. Its text, price, and options come from the `school_labels` table. The build reads the migrations, so a change of a label is a new migration and a new publication.

Serve `public/favicon.ico`.

Image file names do not contain `atelie`. The share image is `back-to-school-share.jpg`.

The side button opens the cart and stays centered on the right edge. It does not cover the top button, WhatsApp, or the catalog button. Its icon lifts on hover and focus, using only transform and opacity. Adding an item bumps the icon and the counter. The click box stays still.

Keep the cart, theme, catalog filters, product customization, and page scripts working across route navigation. Avoid a theme flash.

Controls that expose a tooltip use `pointer-events: none` on the tooltip layer. Keep the hover target under the pointer while the tooltip is visible.

An FAQ item reacts to hover and keyboard focus.

The catalog filter is stored in the Portuguese `filtro` query parameter and restored on page load.

Product data, category records, feedback, coupons, promotion rules, and shipping postal regions come from the D1-backed Worker API. Their records do not live in application source.

On a narrow screen the header is one row. The logo sits on the left. The menu, theme switch, cart, and WhatsApp sit on the right in that order, centered vertically. The @ handle hides when the row needs the room. Those controls stay visible, do not wrap, and do not overlap.

The cart edge rides the left side of the cart panel. Opening and closing share the same transform, and the closing state stays until that transition ends.

## Verification

Run `pnpm run check` before handing off a change. It runs the unit tests and `toolkit check`.

When the site changes, also run `pnpm run test:browser`. For a reported UI regression, add a Playwright test that reproduces the behavior. After changing visible layout or interaction, look at the affected page in a browser at the relevant width, in both themes when shared styles change.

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
