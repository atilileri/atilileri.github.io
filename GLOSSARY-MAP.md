# Context Map

This repo holds more than one domain. Each context keeps its own glossary in `GLOSSARY.md`; this file is the index. Read only the context relevant to what you are working on.

## Contexts

- [Dutch learning journey](./docs/dutch/GLOSSARY.md) — a repo-native, agent-run Dutch practice aimed at Staatsexamen NT2, published on the site. Charted by wayfinder maps [#74](https://github.com/atilileri/atilileri.github.io/issues/74) and [#154](https://github.com/atilileri/atilileri.github.io/issues/154). Its rules live in the `docent` skill at `.agents/skills/docent/`. Context-scoped decisions go in `docs/dutch/adr/`.
- [Site publishing](./docs/site/GLOSSARY.md) — the site's own collections, routes and chrome. Deliberately **thin**: it resolves the three terms of the language mechanism and nothing else. Created by [#88](https://github.com/atilileri/atilileri.github.io/issues/88) when a real ambiguity appeared, per the rule below. It has no `adr/` of its own — a decision about the site as a whole goes in the root `docs/adr/`.

Each context owns its glossary and its ADRs. Decisions that bind more than one context, or the site as a whole, go in the root `docs/adr/` instead. ADR directories are created lazily. `docs/dutch/adr/` and the root `docs/adr/` both exist.

Two contexts moved out to their own repos on 2026-12-18, with their glossaries and ADRs: the ASML AI deck to [atilileri/asml-ai](https://github.com/atilileri/asml-ai) (served at `/asml-ai/`) and the birthday games to [atilileri/20261209](https://github.com/atilileri/20261209) (served at `/20261209/`). Issues about them before that date are still in this repo.

## Not yet modelled

The site's publishing domain now has a glossary, but only where it was ambiguous. **Everything else about it is still unmodelled** — the `garden` statuses, tags, the feed. `src/content.config.ts` defines `blog` and `garden`, plus the Dutch journey's four; the "sports" and "projects" lists an earlier version of this file named are hardcoded arrays inside [now.astro](./src/pages/now.astro), not collections. Add a term only when a real ambiguity appears; do not write one upfront.

## Relationships

- **Dutch learning journey → site publishing.** Settled by [#88](https://github.com/atilileri/atilileri.github.io/issues/88), cut down by [#155](https://github.com/atilileri/atilileri.github.io/issues/155), and written in the skill's [`SITE.md`](./.agents/skills/docent/SITE.md). The journey has its own home at `/nederlands/`: Lessons, Teksten and Sessions render, and the Plan and the Items are data the pages read straight from `docs/dutch/`. Its material borrows the site's `lang` convention and never its `translationId` pairing.
