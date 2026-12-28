# atilileri.github.io

Personal website and digital garden of Atıl İlerialkan, built with [Astro](https://astro.build). Deployed to [GitHub Pages](https://atilileri.github.io).

Other repos serve paths on the same domain: [garden](https://github.com/atilileri/garden) (`/garden/`), [asml-ai](https://github.com/atilileri/asml-ai) (`/asml-ai/`, the ASML AI deck) and [20261209](https://github.com/atilileri/20261209) (`/20261209/`, the hidden birthday games). Keep those paths free here: a page this site builds at one of them would collide with that repo's site.

`public/docent/` (`/docent/`) is written by the publish command of the private `docent` repo, which replaces the whole folder. Don't edit it here.

## Architecture

### Core Framework
- **[Astro](https://astro.build) 6.1.5** - Static site generator with zero client-side JavaScript by default
- **Node.js >= 22.12.0** - Runtime requirement (ES modules)
- **TypeScript** - Type-safe configuration and component development

### Styling
- **[Tailwind CSS 4.0](https://tailwindcss.com)** - Utility-first CSS via Vite plugin (`@tailwindcss/vite`)
- Custom CSS where utilities don't reach: `src/styles/global.css`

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
- `@astrojs/sitemap` - Automatic sitemap generation
- `@astrojs/rss` - RSS feed generation from the blog collection
- `sharp` - Image optimization
- `js-yaml` - Reads the YAML in `docs/dutch/`

## Project Structure

```
├── src/
│   ├── components/          # Footer, TopBar, PipelineVisualizer
│   │   └── dutch/           # Dutch-learning UI
│   ├── content/
│   │   ├── blog/            # Posts (EN/TR pairs)
│   │   ├── garden/          # Digital garden entries
│   │   └── nederlands/      # lessons/, teksten/, sessions/ (written by docent)
│   ├── content.config.ts    # Collection schemas (Zod)
│   ├── layouts/             # BaseLayout
│   ├── lib/                 # dutch/ logic
│   ├── pages/               # File-based routing
│   │   ├── index.astro      # Homepage
│   │   ├── cv.astro         # CV/Resume page
│   │   ├── now.astro        # /now page
│   │   ├── blog/            # Blog index + posts
│   │   ├── garden-old/      # Digital garden v1 (/garden/ is the Quartz site, repo atilileri/garden)
│   │   ├── nederlands/      # Dutch-learning journey
│   │   └── rss.xml.js       # RSS feed endpoint
│   └── styles/              # global.css
├── public/                  # Static assets (images; decks/asml-ai/ redirects old deck links)
├── docs/                    # adr/, agents/, per-context docs + GLOSSARY (dutch, site), research/
├── tools/                   # cv/ print check, media/ offline transcribe and OCR helpers
├── .agents/skills/docent/   # Repo skill (linked from .claude/skills/)
├── AGENTS.md, CLAUDE.md     # Agent instructions
├── GLOSSARY-MAP.md          # Index of the per-context glossaries
├── astro.config.mjs         # Site config + integrations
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
npm test                   # node:test for the docent scripts
```

### Configuration
Site URL, integrations and Vite plugins are in `astro.config.mjs`:
```javascript
export default defineConfig({
  site: "https://atilileri.github.io",
  integrations: [
    mdx(),
    sitemap(),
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

The site builds to `./dist/` and deploys automatically on every push to `main`, once the type check, the tests and the CV print check pass. Pull requests run the same checks without deploying.

## Dependencies

See `package.json`. Runtime: `astro`, `@astrojs/mdx`, `@astrojs/rss`, `@astrojs/sitemap`, `tailwindcss`, `@tailwindcss/vite`, `sharp`, `js-yaml`. Dev: `typescript`, `@astrojs/check`, `playwright` (the CV print check in `tools/cv/`).

All dependencies are ESM-only (`"type": "module"`).

## Licence

This repository carries two licences.

| What | Where | Licence |
|------|-------|---------|
| Code | Everything else | [MIT](LICENSE) |
| Content | `src/content/`, `docs/` | [CC BY 4.0](LICENSE-CONTENT) |

Reuse the code freely, keeping the copyright notice. Reuse the content freely, crediting "Atıl İlerialkan" with a link to https://atilileri.github.io.
