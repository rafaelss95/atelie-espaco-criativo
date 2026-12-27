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

Read the coding standards before any change, and the doc of the part you change.

<!-- sort:docs -->

- [Coding standards](docs/coding-standards.md) hold the rules of the code, the files, and the verification
- [Extra](docs/extra.md) covers the child that a visitor adds to an item, on every page that shows it
- [Home page](docs/home-page.md) covers each section of the home page
- [Interface](docs/interface.md) covers what the pages share, such as the header, the order buttons, the motion, and the address of a dialog
- [Metrics](docs/metrics.md) says what the site measures and what it never sends
- [Page of an item](docs/item-page.md) covers the layout, the prices, the fields, and the order bar
- [Photos of an item](docs/item-photos.md) covers the photos, their larger view, and the words of the order on them
- [Shop data](docs/shop-data-api.md) covers the database, the API, and the migrations

<!-- /sort:docs -->
