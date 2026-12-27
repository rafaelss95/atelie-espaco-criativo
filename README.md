# Shop site

The shop site of `Ateliê Espaço Criativo` is an Astro app in this repository.

## Deploy

A push to main deploys the site via Cloudflare Workers Builds.

## Shop

`pnpm run dev` starts the local site. `pnpm run build` writes the static pages to `dist`.

`public/_headers` lets the browser keep the files of `_astro` for a year. The build names each one after its content or its source and size, so a new version has a new address.

## Start

Node comes from `.node-version`. `pnpm install` installs the pinned tools and writes the Git hooks of the [toolkit](https://github.com/rafaelss95/toolkit), which run the checks before each commit and drop the lines that credit a coding tool.

- `pnpm run check` runs the unit tests and every check of the toolkit
- `pnpm run format` formats the files
- `pnpm run test:browser` runs the browser tests of the site

CI runs the same checks on each pull request, checks that its title is a Conventional Commit, and scans the Git history for secrets.

## Docs

Read the coding standards before any change, and the doc of the part you change. `pnpm run format` writes this list from the title and the first sentence of each doc.

<!-- docs -->

- [Coding standards](docs/coding-standards.md): These rules apply to every change in this repository
- [Extra](docs/extra.md): These rules cover the child that a visitor adds to any item, on every page that shows it
- [Home page](docs/home-page.md): These rules cover the sections of the home page
- [Interface](docs/interface.md): These rules cover what the pages of the shop share, such as the header, the order buttons, the motion, and the address of a dialog
- [Metrics](docs/metrics.md): The shop measures the visits and records how people use the site, the same way as the Natal Colorido shop
- [Page of an item](docs/item-page.md): These rules cover the page of every item, with its layout, its prices, its fields, and its order bar
- [Photos of an item](docs/item-photos.md): These rules cover the photos of every item, on its page, enlarged, and on its card, and the words of the order on them
- [Shop data](docs/shop-data-api.md): Cloudflare D1 stores the customer feedback and the school labels

<!-- /docs -->
