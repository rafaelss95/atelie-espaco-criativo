# Shop site

The shop site of `Ateliê Espaço Criativo` is an Astro app in this repository.

## Deploy

A push to main deploys the site via Cloudflare Workers Builds.

## Shop

`pnpm run dev` starts the local site. `pnpm run build` writes the static pages to `dist`.

See [docs/shop-data-api.md](docs/shop-data-api.md) for the data of the shop and [docs/metrics.md](docs/metrics.md) for what the site measures.

## Start

Node comes from `.node-version`. `pnpm install` installs the pinned tools and writes the Git hooks of the [toolkit](https://github.com/rafaelss95/toolkit), which run the checks before each commit and drop the lines that credit a coding tool.

- `pnpm run check` runs the unit tests and every check of the toolkit
- `pnpm run format` formats the files
- `pnpm run test:browser` runs the browser tests of the site

CI runs the same checks on each pull request, checks that its title is a Conventional Commit, and scans the Git history for secrets.

## Standards

Read [docs/coding-standards.md](docs/coding-standards.md) before changing this repository.
