# AGENTS.md — guidance for AI agents and contributors

This file describes how to work on the be-oi.be website so automated agents and human contributors stay consistent.

## Project summary

- **What**: Public static website for beOI (Belgian Olympiad in Informatics).
- **Stack**: [Astro](https://astro.build/) (static site generator), npm, Node.js **22.12.0+** (Astro 7 drops Node 18/20).
- **Hosting**: S3 bucket `be-oi.be` (region `eu-central-1`) behind CloudFront distribution `E1HFWB6I0WMJ8D`. Public URL: `https://www.be-oi.be` (`site` in `astro.config.mjs`).
- **Languages**: Astro locales `fr`, `nl`, `en`, `de` (all URL-prefixed). **All four locales ship real page content** under `src/pages/fr/`, `src/pages/nl/`, `src/pages/en/`, and `src/pages/de/`. Root `/` is a language picker (Nederlands / Français / Deutsch / English); browsers whose language list includes `fr`, `nl`, or `de` are redirected client-side to the matching locale.

Do **not** introduce a server runtime, SSR adapters, or a CMS unless explicitly requested. Keep the site statically buildable with `npm run build`.

## Important rules

- **All locales, every time.** Any change to user-facing content, routes, navigation, FAQ, contest steps, UI strings, or page structure **must be applied to all four locales** (`fr`, `nl`, `en`, `de`) in the same change. Do not ship an update that only touches one language unless the user explicitly scoped the work to a single locale.
- When adding a page or route, create the parallel files under `src/pages/fr/`, `src/pages/nl/`, `src/pages/en/`, and `src/pages/de/` (same path suffix in each folder).
- When editing shared data, update every locale file that exists for that content type — for example all of `src/data/faq/fr.html`, `nl.html`, `en.html`, and `de.html`, or `src/data/contest-steps/fr.ts`, `nl.ts`, `en.ts`, and `de.ts` plus matching files under `src/data/contest-step-details/{fr,nl,en,de}/`.
- When adding or changing UI chrome (nav labels, buttons, form messages), extend **all** entries in `src/data/ui-i18n.ts`, not just English.
- Before finishing, sanity-check that `fr`, `nl`, `en`, and `de` stay in sync (same pages exist, same links work, no locale left pointing at another language’s URL).

## Commands

```bash
npm install          # install dependencies
npm run dev          # local dev server (http://localhost:4321)
npm run check        # Astro + TypeScript diagnostics
npm test             # Node built-in test runner (src/**/*.test.ts)
npm run build        # write static output to dist/
npm run preview      # preview dist/ locally
```

CI deploy (on push to `main`): install → check → build → `aws s3 sync dist/ s3://be-oi.be/ --delete` → CloudFront invalidation of `/*` on distribution `E1HFWB6I0WMJ8D`.

## Directory layout

```
astro.config.mjs          # site URL + i18n routing
package.json              # scripts and dependencies
src/
  assets/
    steps/                # web contest roadmap illustrations (SVG)
  layouts/
    BaseLayout.astro      # shared HTML document shell
  pages/
    index.astro           # language picker at / (auto-redirect fr/nl/de via inline script)
    de/                   # German routes (/de/...) — mirrors en/ page structure
    en/                   # English routes (/en/...)
    fr/                   # French routes (/fr/...) — mirrors en/ page structure
    nl/                   # Dutch (Flemish) routes (/nl/...) — mirrors en/ page structure
public/                   # static assets copied as-is into dist/ (served as-is)
  favicon.ico             # browser tab icon (+ PNG sizes, apple-touch-icon)
  robots.txt              # crawl policy + sitemap pointer
dist/                     # build output (gitignored); also sitemap-*.xml from @astrojs/sitemap
.github/workflows/
  deploy.yml              # build + S3 sync + CloudFront invalidation
```

### Contest step images

- Edit Inkscape sources and site assets in place under `src/assets/steps/stepN-*.svg` (imported from `src/data/contest-steps/images.ts`). Keep them cropped to the artwork bounds for layout. Do **not** put working masters under `public/` (they would ship with the site).

## i18n conventions

- Astro i18n is configured in `astro.config.mjs` with `locales: ['fr', 'nl', 'en', 'de']`, `prefixDefaultLocale: true`, and `redirectToDefaultLocale: false` (`defaultLocale: 'fr'`). The last setting keeps `/` as the language picker instead of Astro’s built-in redirect stub. All locales listed in `contentLocales` (`src/data/i18n.ts`) ship real content — currently `fr`, `nl`, `en`, and `de`.
- Keep URL paths parallel across locales (e.g. `/fr/contest/faq/`, `/nl/contest/faq/`, `/en/contest/faq/`, `/de/contest/faq/`).
- **French copy**: use Belgian French (`fr_BE`) wording. The full name is *Olympiade belge d'Informatique*. FAQ body in `src/data/faq/fr.html`; contest step copy in `src/data/contest-steps/fr.ts` and `src/data/contest-step-details/fr/`.
- **Dutch copy**: use **Flemish** (`nl_BE`) wording. The full name is *Belgische Informatica-olympiade* (not a literal translation of “Belgian Olympiad in Informatics”). FAQ in `src/data/faq/nl.html`; contest steps in `src/data/contest-steps/nl.ts` and `src/data/contest-step-details/nl/`.
- **English copy**: FAQ in `src/data/faq/en.html`; contest steps in `src/data/contest-steps/en.ts` and `src/data/contest-step-details/en/`.
- **German copy**: use standard German (`de_BE` for `og:locale`). The full name is *Belgische Informatik-Olympiade* (parallel to Flemish, not a literal translation of the English name). Address the reader with **du**. Translate from the English copy; when English is ambiguous (school stages, tone, official name), follow the Flemish wording. FAQ in `src/data/faq/de.html`; contest steps in `src/data/contest-steps/de.ts` and `src/data/contest-step-details/de/`.
- Shared UI strings for all locales live in `src/data/ui-i18n.ts`.
- Set `lang` on `BaseLayout` to `"fr"`, `"nl"`, `"en"`, or `"de"` for locale pages; pass a page-specific `description` for SEO.
- Head metadata (description, Open Graph, Twitter, canonical, hreflang, favicon) is emitted by `BaseLayout`. Hreflang and the sitemap include every locale in `contentLocales`.
- Prefer keeping copy in locale-specific page files or the matching data modules above rather than hard-coding only one language in shared components.

## Published step results

Dropping an anonymised aggregate `src/data/results/<step-id>.json` makes the "Results & stats" panel appear on that step (all locales, no code change). Format and rules: `src/data/results/README.md`. The build validates the file and fails with a clear message. Never commit the raw contest-platform export.

## Coding conventions

- Indentation: 2 spaces (see `.editorconfig`).
- Prefer simple Astro components and plain HTML/CSS unless a library is justified.
- Do not commit `node_modules/`, `dist/`, or `.astro/`.
- Do not commit AWS credentials or `.env` files with secrets.
- Keep the README beginner-friendly when documenting new workflows.

## Deployment notes for agents

- Production deploy is via GitHub Actions (see [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)) using secrets `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`.
- Deploy targets **`s3://be-oi.be/`** (not `www.be-oi.be`), then invalidates CloudFront so CDN edge caches refresh.
- Manual equivalent:

```bash
npm run build
aws s3 sync dist/ s3://be-oi.be/ --delete --region eu-central-1
aws cloudfront create-invalidation --distribution-id E1HFWB6I0WMJ8D --paths "/*"
```

- Never print or invent credentials. Assume secrets are already configured in GitHub / the local AWS CLI profile.

## Out of scope (for now)

- Porting content from the legacy Middleman site (`beoi.be-oi.be`) unless asked.
- Styling frameworks, analytics, or contest-state logic unless requested.

## Agent skills

### Issue tracker

Issues and specs live as markdown files in `.scratch/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Five roles: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one root `GLOSSARY.md` and `docs/adr/`. See `docs/agents/domain.md`.
