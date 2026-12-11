# atilileri.github.io

Personal website and digital garden of Atıl İlerialkan, built with [Astro](https://astro.build). Deployed to [GitHub Pages](https://atilileri.github.io).

## Architecture

### Core Framework
- **[Astro](https://astro.build) 6.1.5** - Static site generator with zero client-side JavaScript by default
- **Node.js >= 22.12.0** - Runtime requirement (ES modules)
- **TypeScript** - Type-safe configuration and component development

### Styling
- **[Tailwind CSS 4.0](https://tailwindcss.com)** - Utility-first CSS via Vite plugin (`@tailwindcss/vite`)
- Custom CSS where utilities don't reach: `src/styles/global.css`, `src/styles/bday26.css`, and a `theme-asml.css` per deck under `src/pages/decks/`

### Content System
Astro Content Collections with Zod schema validation, defined in `src/content.config.ts`:

| Collection | Loader | Schema Fields |
|------------|--------|---------------|
| `blog` | glob `src/content/blog/**/*.{md,mdx}` | `title`, `description`, `pubDate`, `updatedDate?`, `heroImage?`, `tags[]`, `draft`, `lang` (en/tr), `translationId?` |
| `garden` | glob `src/content/garden/**/*.{md,mdx}` | `title`, `description`, `lastUpdated`, `status` (seedling/budding/evergreen), `kind` (project/deck/note), `tags[]`, `link?`, `github?`, `featured`, `order` |
| `dutchLessons` | glob `src/content/nederlands/lessons/**/*.{md,mdx}` | `title`, `description`, `date`, `objective`, `items[]` |
| `dutchTeksten` | glob `src/content/nederlands/teksten/**/*.md` | `title`, `date`, `session`, `items[]`, `gist`, `prompts[]` |
| `dutchSessions` | glob `src/content/nederlands/sessions/**/*.md` | `number`, `title`, `date`, `theme`, `objective`, `angle`, `lessons[]`, `teksten[]`, `episode?`, `intakes[]`, `limits[]`, `prompts[]` |
| `dutchItems` | file `docs/dutch/items.yml` | `nl`, `article?`, `tr`, `en`, `bridge?`, `hook?`, `trap?`, `split?`, `pictures?` |

The docent skill (`.agents/skills/docent/`) writes the Dutch collections.

### Integrations
- `@astrojs/mdx` - MDX support for JSX components in markdown
- `@astrojs/sitemap` - Automatic sitemap generation (skips the hidden `/20261209/` pages)
- `@astrojs/rss` - RSS feed generation from the blog collection
- `sharp` - Image optimization
- `reveal.js` - Slide decks under `/decks/`
- `smplr` - Piano samples for the bday26 games
- `js-yaml` - Reads the YAML in `docs/dutch/`

## Project Structure

```
├── src/
│   ├── components/          # Footer, TopBar, PipelineVisualizer
│   │   ├── bday26/          # Birthday games UI
│   │   ├── deck/            # reveal.js deck components
│   │   └── dutch/           # Dutch-learning UI
│   ├── content/
│   │   ├── blog/            # Posts (EN/TR pairs)
│   │   ├── garden/          # Digital garden entries
│   │   └── nederlands/      # lessons/, teksten/, sessions/ (written by docent)
│   ├── content.config.ts    # Collection schemas (Zod)
│   ├── layouts/             # BaseLayout, BdayLayout
│   ├── lib/                 # asml-ai/, bday26/, dutch/ logic
│   ├── pages/               # File-based routing
│   │   ├── index.astro      # Homepage
│   │   ├── cv.astro         # CV/Resume page
│   │   ├── now.astro        # /now page
│   │   ├── blog/            # Blog index + posts
│   │   ├── garden-old/      # Digital garden v1 (/garden/ is the Quartz site, repo atilileri/garden)
│   │   ├── decks/           # asml-ai/ talk, showcase-for-asml/
│   │   ├── nederlands/      # Dutch-learning journey
│   │   ├── 20261209/        # Hidden birthday games (noindex, not in sitemap)
│   │   └── rss.xml.js       # RSS feed endpoint
│   └── styles/              # global.css, bday26.css
├── public/                  # Static assets (images, fonts, 20261209/ media)
├── docs/                    # adr/, agents/, per-context docs + GLOSSARY (asml-ai, bday26, dutch, site), research/, user-research/
├── tests/                   # Playwright: asml-ai/ (deck goldens), bday26/ (smoke)
├── tools/                   # cv/ print check, media/ offline transcribe and OCR helpers
├── .agents/skills/docent/   # Repo skill (linked from .claude/skills/)
├── AGENTS.md, CLAUDE.md     # Agent instructions
├── GLOSSARY-MAP.md          # Index of the per-context glossaries
├── astro.config.mjs         # Site config + integrations
├── playwright.config.ts     # Builds, previews on :4331, runs the browser tests
└── dist/                    # Build output (gitignored)
```

## Development

### Prerequisites
- Node.js >= 22.12.0
- npm

### Commands

```bash
npm install                # Install dependencies
npm run dev                # Dev server at localhost:4321
npm run build              # Production build to ./dist/
npm run preview            # Preview production build locally
npm run check              # astro check (types and diagnostics)
npm test                   # node:test for docent scripts and bday26 logic
npm run test:deck          # Playwright screenshot goldens for the asml-ai deck
npm run test:deck:goldens  # Update those goldens
npm run test:smoke         # Playwright smoke tests for the bday26 games
```

### Configuration
Site URL, integrations and Vite plugins are in `astro.config.mjs`:
```javascript
export default defineConfig({
  site: "https://atilileri.github.io",
  integrations: [
    mdx(),
    sitemap({ filter: (page) => !page.includes("/20261209/") }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
```

## Deployment

**Target:** GitHub Pages via GitHub Actions

**Workflow:** `.github/workflows/deploy.yml`
- Triggers: Push to `main`/`master`, or manual dispatch
- Build: `withastro/action@v3` with Node.js 24
- Deploy: `actions/deploy-pages@v4`
- Permissions: `pages: write`, `id-token: write`

The site builds to `./dist/` and deploys automatically on every push.

## Dependencies

See `package.json`. Runtime: `astro`, `@astrojs/mdx`, `@astrojs/rss`, `@astrojs/sitemap`, `tailwindcss`, `@tailwindcss/vite`, `sharp`, `reveal.js`, `smplr`, `js-yaml`. Dev: `typescript`, `@astrojs/check`, `@playwright/test`, `playwright`.

All dependencies are ESM-only (`"type": "module"`).

## Licence

This repository carries two licences.

| What | Where | Licence |
|------|-------|---------|
| Code | Everything else | [MIT](LICENSE) |
| Content | `src/content/`, `docs/` | [CC BY 4.0](LICENSE-CONTENT) |

Reuse the code freely, keeping the copyright notice. Reuse the content freely, crediting "Atıl İlerialkan" with a link to https://atilileri.github.io.
