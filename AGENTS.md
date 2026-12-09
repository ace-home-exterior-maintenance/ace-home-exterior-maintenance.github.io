# Working on the Ace Home Exterior Maintenance site

This is a single-page marketing site for a lawn care and exterior maintenance
business in Roswell, GA, built with Astro, TypeScript, Tailwind CSS v4 and
daisyUI from a Forge scaffold. It deploys as static files to Cloudflare Pages.
There is no CMS, blog or client framework.

- Compose pages with [BaseLayout.astro](src/layouts/BaseLayout.astro). It owns
  the document shell, header, footer, skip link and metadata; never add another
  `main` landmark.
- Business content lives in typed Astro content collections and config files,
  not in component markup. Read collections with `getCollection()` in
  components.
- The site has one light daisyUI theme, `ace`, defined in
  [src/themes/site-theme.ts](src/themes/site-theme.ts). There is no dark mode.
  Use semantic classes (`bg-base-100`, `bg-base-200`, `bg-primary`,
  `text-primary-content`, `btn-accent`, `bg-neutral`) and the brand colors
  `text-muted`, `text-gold` and `text-highlight`. Never hard-code hex colors in
  components. On green surfaces add `focus-ring-highlight` so focus outlines
  stay visible, and use `text-muted` and `text-gold` only on cream or sage.
- Headings use Gelasio 700 (`h1` to `h3` get it automatically) and body text
  uses Barlow 400, 600 and 700, bundled from Fontsource. Import only weights the
  site uses.
- Client JavaScript is small inline `<script>` blocks in the component that
  needs it (mobile menu, turf rounds disclosure, quote form). The Lighthouse
  budget allows 0 bytes of script files.

## Where to edit

- [src/config/site.ts](src/config/site.ts): site name, home page title,
  description, canonical URL, business phone and email, the hero promises and
  navigation. It reads `src/content/areas.json` to derive the base city, region
  and the area text in the title, description, hero and footer, so city names
  are edited only in `areas.json`. Components read these values; don't repeat
  them as literals.
- [src/config/quote-form.ts](src/config/quote-form.ts): `quoteFormMode`, the
  quote form's submit mode. Today the only mode is `fallback`, which opens a
  pre-filled `mailto:` message.
- [src/content.config.ts](src/content.config.ts) defines four collections.
  Their schemas live in `src/lib/service-areas.ts` (areas) and
  `src/lib/content/` (plans, process steps, services):
  - `services`: one YAML file per service in `src/content/services/`, including
    the turf care rounds.
  - `plans`: `src/content/plans.json`, the weekly and biweekly mowing plans.
  - `processSteps`: `src/content/process-steps.json`, the "How it works" steps.
  - `areas`: `src/content/areas.json`, the cities served. Exactly one has
    `baseCity: true`.
- `src/components/sections/`: one component per landing-page section, in page
  order `Hero`, `Services`, `Plans`, `Areas`, `Quote`, composed by
  [src/pages/index.astro](src/pages/index.astro). Their ids (`top`, `services`,
  `plans`, `areas`, `quote`) are linked from the navigation and other sections;
  keep them stable.
- `src/components/ui/`: generic daisyUI components (`Button`, `LinkButton`,
  `Section`, `Card`, `Badge`, `Container`) that take props and slots only and
  never import content or config. [docs/components.md](docs/components.md)
  catalogues their props and usage; add an entry and a container test for each
  new component.
- `src/components/navigation/`: `Header.astro` (logo, section links, tap-to-call,
  mobile menu) and `Footer.astro`.
- `src/components/seo/`: `SeoHead.astro` (meta tags) and
  `LocalBusinessJsonLd.astro` (`LandscapingBusiness` structured data).
- `src/themes/site-theme.ts`: theme colors, radii and the browser
  `theme-color`. `src/styles/global.css`: font imports, the daisyUI plugin and
  its `exclude` list, and global styles.
- `src/assets/ace-logo.png`: the logo. The favicon, touch icon, manifest icons
  and social card are generated from it by `src/assets/brand-images.ts`.
- Pure logic (schemas, sorting, quote-form helpers) goes in `src/lib/` with
  unit tests; coverage there must stay at 100%.

Let `npm run build` generate `dist/` from source. Don't edit `dist/`.

## Checks by change

Run `npm run format` and `npm run lint` for every change. Then:

- Business content (collections, `site.ts` values): `npm run test:unit`,
  `npm run build`, `npm run validate:build`, then `npm run test:e2e`. Some
  browser tests read the content files to compare with the page.
- Schemas or other `src/lib/` and `src/config/` code: `npm run typecheck` and
  `npm run test:coverage` (100% thresholds), then `npm run build`.
- Components, layout or interactions: `npm run typecheck`, `npm run build`,
  `npm run validate:build`, `npm run test:e2e` (includes the axe accessibility
  suite) and `npm run lighthouse:ci`. Review the page with `npm run dev`.
- Colors, fonts, images or global CSS: the component checks above, plus a manual
  contrast and focus check on every surface. Watch the Lighthouse total transfer
  budget (125,000 bytes); the page is close to it.
- New routes or required output files: add them to `scripts/validate-build.ts`.
- Docs only: `npm run format` and `npm run lint` (Markdown and spelling).

`npm run test:e2e` and `npm run lighthouse:ci` serve the existing `dist/`; run
`npm run build` first. `npm run quality` runs everything.

## Gotchas

- `getCollection()` returns `[]` under Vitest. Keep collection reads in
  components or `src/content/`, and unit-test schemas and pure helpers instead.
- The `file()` and `glob()` loaders log, rather than throw, errors from
  list-level checks. Components call `parsePlans()`, `parseServices()` and
  similar helpers so duplicates fail the build.
- daisyUI emits CSS for component names that appear as plain words in markup.
  `global.css` excludes unused ones (`collapse`, `diff`, `label`, `list`,
  `loading`, `menu`, `range`, `status`, `steps`, `toggle`). Remove a name from
  `exclude` before using that component.
- Playwright and Lighthouse use port 4321 by default. Set `PLAYWRIGHT_PORT` for
  Playwright when another preview holds it. The Lighthouse runner always uses
  4321, so make sure nothing else is listening there.
- The business email in `site.ts` is a placeholder marked `TODO: confirm`.

See the [README](README.md) for setup, deployment and infrastructure, and
[package.json](package.json) for dependency versions and scripts.
