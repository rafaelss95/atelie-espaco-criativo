# Coding standards

These rules apply to every change in this repository. They are the rules no tool checks, so a reviewer looks for them by hand. The rules that tools enforce are linked under [Automatic rules](#automatic-rules).

The [coding standards of the toolkit](https://github.com/rafaelss95/toolkit/blob/main/docs/coding-standards.md) apply here as well. This file adds the rules of the code of the shop. The [docs of each part](../README.md#docs) hold what the pages show and how they behave.

## Copy

Text shown to shoppers is Brazilian Portuguese and lives in `source/copy.ts`. Everything else is American English.

A list of things that take a label is in the plural, in a button and in a sentence, such as `Garrafas` and `Ideal para colas, réguas, borrachas`.

Shop-managed content such as feedback, label texts, and prices comes from the migrations and the D1 API. Public route files in `src/pages` stay Portuguese.

## Components

Options that exclude each other are one enum with a default, never a boolean for each. The size of a button is `ButtonSize`, so no button asks to be compact and large at once.

A component takes at most one boolean, for a yes or no that stands on its own, such as `shouldShineOnArrival`. The toolkit counts them, and a person tells whether one of them is really a look and belongs in an enum.

A component says what it is on the screen. When the web already has a word for it, as in `Chip`, `Dialog`, `TextField`, `Tooltip`, or `Watermark`, the component takes that word.

A component that serves every item of the shop says `Item`, such as `ItemCard` or `ItemGallery`, because the shop will sell more than labels. Only a component that draws a label or explains one says `Label`. The data keeps `SchoolLabel`, after the table that holds it.

A visitor selects in two ways. `RadioGroup` holds the `RadioButton` of each option when one of them is always on, and `RadioLook` says whether the chosen one shows a check or a filled card. `Checkbox` turns one thing on or off. No other component draws a selection of its own.

## Style sheets

Titles use DynaPuff and texts use Nunito. The files in `src/assets/fonts` hold only the Latin letters, the digits, and the punctuation of the shop, so a page loads faster. A text that needs another character needs a new cut of the font. The licenses are in `docs/font-licenses`.

The name and the class on a label use Chewy, in every item, in every photo, and in the draft of the home page, through the class `label-words`. The schools use it too. Nothing else uses it.

A value that repeats is a token in `src/styles/tokens.css`. A look that components share, such as the letters of a title or a bubble, is a class in `src/styles/shared.css`, and the component keeps only what is its own. A shared keyframe lives in `src/styles/motion.css`.

No selector names an element, so the shared looks of some elements are classes of `src/styles/shared.css` as well. A link that is not underlined takes `link`, a list without marks takes `list`, and every `picture` takes `picture`, which keeps its sources out of the layout.

Controls that expose a tooltip use `pointer-events: none` on the tooltip layer. Keep the hover target under the pointer while the tooltip is visible. A tooltip answers to the mouse and never to a finger, because a touch would only make it blink.

## Page scripts

Keep the theme and the page scripts working across route navigation. Avoid a theme flash.

## Shop facts

Do not use a retired Pages host. The WhatsApp number, the delivery area, the time zone, and every address of the shop live in `source/shop.ts`, and no text or script writes them again. The official address of the site is `shop.website`, and nothing else repeats it. A preview shares its own picture, from an address made of its branch and `shop.workerHost`, so its link shows the picture before the site is published.

## Files

Name files, folders, and images in English. Keep the route files in `src/pages` in Portuguese.

Image file names do not contain `atelie`. The share image is `back-to-school-share.jpg`.

Serve `public/favicon.ico`.

Do not keep draft experiments in the repository.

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
