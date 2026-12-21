# Atelie Espaco Criativo

The home of the shop site of the atelier. The pages are not in this repository yet, and nothing here publishes the site.

## Start

Node comes from `.node-version`. `pnpm install` installs the pinned tools and writes the Git hooks of the [toolkit](https://github.com/rafaelss95/toolkit), which run the checks before each commit and drop the lines that credit a coding tool.

- `pnpm run check` runs every check of the toolkit
- `pnpm run format` formats the files

CI runs the same checks on each pull request, checks that its title is a Conventional Commit, and scans the Git history for secrets.

## Standards

Read [docs/coding-standards.md](docs/coding-standards.md) before changing this repository.
