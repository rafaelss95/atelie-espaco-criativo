# Agents

Read and follow [docs/coding-standards.md](docs/coding-standards.md) before changing this repository, including its verification workflow. Then read the doc of the part you change, from the [list in the README](README.md#docs). It holds rules that no tool checks.

## Rules

The [toolkit](https://github.com/rafaelss95/toolkit) holds every rule: format, lint, the page checks, the source checks, styles, and the workflows. The configuration files of this repository only extend it. What belongs to this shop alone stays here.

- `tests` holds the tests of the behavior of the shop
- `toolkit.config.json` describes the pages

A new rule, or a change to one, goes to the toolkit through a pull request there, never into a script or a check of this repository.
