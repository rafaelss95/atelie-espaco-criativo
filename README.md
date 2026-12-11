# Ateliê Espaço Criativo

The shop site is an Astro app in this repository.

## Deploy

A push to main deploys the site via Cloudflare Workers Builds.

## Shop

`npm run dev` starts the local site. `npm run build` writes the static pages to `dist`.

See [docs/melhor-envio.md](docs/melhor-envio.md) for the Melhor Envio Worker setup.

## Checks

`npm run check` runs every command below.

- `npm run lint` runs oxlint with the correctness, suspicious, perf, pedantic, and style rules
- `npm run format:check` runs oxfmt
- `npm run typecheck` runs the TypeScript compiler
- `npm run check:sorted` checks JSON keys, enum members, type fields, `.gitignore`, and the marked lists in this file
- `npm run check:source` checks types, visible text, and CSS
- `npm run check:documents` builds the site and checks accessibility, links, and page metadata
- `npm test` runs Vitest and fails under 90% coverage of `source`
- `npm run check:commits` checks commit subjects since `origin/main`

## Commit subjects

<!-- sort:commit-types -->

- build
- ci
- docs
- feat
- fix
- perf
- refactor
- revert
- style
- test

<!-- /sort:commit-types -->

## Standards

Read [docs/coding-standards.md](docs/coding-standards.md) before changing this repository.
