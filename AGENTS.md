# Working on the Ace Home Exterior Maintenance site

This is a single-page marketing site for a lawn care and exterior maintenance
business in Roswell, GA, built with Astro, TypeScript, Tailwind CSS v4 and
daisyUI from a Forge scaffold. It deploys as static files to Cloudflare Pages.
There is no blog or client framework. The owner edits content in Sveltia CMS at
`/admin/`, and every save opens a pull request;
[docs/editing-content.md](docs/editing-content.md) is the owner's guide to it.

- Compose pages with [BaseLayout.astro](src/layouts/BaseLayout.astro). It owns
  the document shell, header (which starts with the skip link), footer and
  metadata; never add another `main` landmark.
- Build sections from the `ui` components in `src/components/ui/` (see the
  [component catalogue](docs/components.md)) before writing new markup or CSS.
- All copy and business details are content: Markdown frontmatter files in
  `src/content/`, never literals in component markup or templates. New copy
  needs a field in a content model, so the owner can edit it in the CMS. Read content through the
  accessors in [src/content/entries.ts](src/content/entries.ts)
  (`getBusiness()`, `getSection()`, `getServices()` and so on), which apply the
  stricter checks in `src/lib/`.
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
  needs it (the `Dropdown` close-on-Escape enhancement, quote form). The turf
  rounds use `Collapse`, a native `<details>`, and need no script. The Lighthouse
  budget allows 0 bytes of script files.

## Branches and the dev site

[docs/guides/branches-and-dev-site.md](docs/guides/branches-and-dev-site.md)
has the details.

- Small text and content changes branch from `main` and merge to `main`, which
  deploys the live site.
- Larger changes that need a preview branch from `dev` and merge to `dev`.
  Each `dev` push deploys to <https://dev.acehomeexterior.com>, behind
  Cloudflare Access.
- Promote with a `dev` → `main` pull request merged with a **merge commit**,
  never squashed or rebased.
- Dependabot pull requests and CMS saves stay on `main`. When `main` moves,
  `.github/workflows/sync-dev.yml` opens or updates one "Sync main into dev"
  pull request that carries them into `dev`; merge it with a merge commit too.
  The workflow uses only `GITHUB_TOKEN` (`contents: read`,
  `pull-requests: write`) and never merges or force-pushes. Resolve its
  conflicts on a branch from `dev`, not in GitHub's conflict editor.
- Access to the dev site: ask an RM operator.

## Where to edit

- [src/config/content-models/](src/config/content-models/): one
  `@rm-industries/content-model` model per collection, registered in
  `registry.ts`; [src/content.config.ts](src/content.config.ts) builds the
  Astro collections from them. Field order in a model is the CMS form order.
  Collection names are kebab-case.
- `src/content/`: the content, all `.md` files with frontmatter (no JSON or
  YAML files):
  - `business.md`: name, phone, email, `baseCity` (an area's file name), and
    the home page title and description.
  - `sections/<name>.md`: each section's copy (`header`, `hero`, `services`,
    `plans`, `areas`, `quote`, `footer`), plus `not-found` for the 404 page. Copy may use placeholders such as
    `{phone}`, `{baseCity}` or `{nearbyAreas}`; see `defineBusiness()` in
    `src/lib/content/business.ts`.
  - `services/`, `plans/`, `process-steps/`, `areas/`: one file per entry,
    ordered by an `order` field. Only one service may have turf care `rounds`.
- [src/integrations/sveltia/config.ts](src/integrations/sveltia/config.ts): the
  CMS configuration (GitHub token sign-in, editorial workflow: each save goes to
  a `cms/<collection>/<slug>` branch and pull request). Its collections come
  from the content models. The `/admin` page,
  [src/integrations/sveltia/admin/index.astro](src/integrations/sveltia/admin/index.astro),
  which `src/integrations/sveltia/index.ts` adds to the build, loads it and
  formats Markdown saves with `@rm-industries/browser-oxfmt`, whose assets `scripts/sveltia-formatter.ts` copies to `dist/admin/formatter/`.
  `oxfmt` is pinned to the exact version that package supports; Dependabot
  updates the two together.
- [src/config/site.ts](src/config/site.ts): settings that aren't content: the
  canonical URL, language and repository metadata.
- [src/config/deployment.ts](src/config/deployment.ts): the deployment the build
  is for, resolved once from the `DEPLOYMENT` build variable. `DEPLOYMENT=dev`,
  set only by the dev deploy job, builds a `noindex, nofollow` site with
  `robots.txt` disallowing everything and no sitemap, JSON-LD or `/admin`.
  Unset is production. Read `deployment` from this module; never read the
  variable anywhere else.
- [src/config/quote-form.ts](src/config/quote-form.ts): `quoteFormMode`, the
  quote form's submit mode. Today the only mode is `fallback`, which opens a
  pre-filled `mailto:` message. Field behavior is `quoteFields` in
  `src/lib/quote-form.ts`; field labels and errors are in
  `sections/quote.md`.
- `src/components/sections/`: one component per landing-page section, in page
  order `Hero`, `Services`, `Plans`, `Areas`, `Quote`, composed by
  [src/pages/index.astro](src/pages/index.astro). Their ids (`top`, `services`,
  `plans`, `areas`, `quote`) are linked from the navigation and other sections;
  keep them stable.
- `src/components/ui/`: generic daisyUI components (`Button`, `LinkButton`,
  `Section`, `HeroBanner`, `Card`, `Badge`, `StepMarker`, `Collapse`,
  `Container`, `Navbar`, `Menu`, `Dropdown`, `Footer`, `FormField`) that take
  props and slots only and never import content or config. Surface colors come
  from the shared map in `surfaces.ts`. [docs/components.md](docs/components.md)
  catalogues their props and usage; add an entry (props table and `astro`
  example) and a container test for each new component.
  `catalogue.test.ts` fails when a component has no entry.
- `src/components/navigation/`: `Header.astro` (logo, section links, tap-to-call,
  mobile `<details>` menu) and `Footer.astro`, composed from the `ui` library.
- `src/components/seo/`: `SeoHead.astro` (meta tags) and
  `LocalBusinessJsonLd.astro` (`LandscapingBusiness` structured data).
- `src/themes/site-theme.ts`: theme colors, radii and the browser
  `theme-color`. `src/styles/global.css`: font imports, the daisyUI plugin and
  its `exclude` list, and global styles.
- `src/assets/ace-logo.png`: the logo. The favicon, touch icon, manifest icons
  and social card are generated from it by `src/assets/brand-images.ts`.
- Pure logic (schemas, sorting, quote-form helpers) goes in `src/lib/` with
  unit tests; coverage there must stay at 100%. The exception is logic private
  to the `ui` library, such as `button-classes.ts`: it stays in
  `src/components/ui/` because `ui` components import nothing outside that
  folder, and the same 100% coverage applies to its `.ts` files.

Let `npm run build` generate `dist/` from source. Don't edit `dist/`.

## Checks by change

Run `npm run format` and `npm run lint` for every change. Then:

- Content (`src/content/`) or models: `npm run test:unit`,
  `npm run build`, `npm run validate:build`, then `npm run test:e2e`. Some
  browser tests read the content files to compare with the page.
- Schemas or other `src/lib/` and `src/config/` code: `npm run typecheck` and
  `npm run test:coverage` (100% thresholds), then `npm run build`.
- Components, layout or interactions: `npm run typecheck`, `npm run build`,
  `npm run validate:build`, `npm run test:e2e` (includes the axe accessibility
  suite) and `npm run lighthouse:ci`. Review the page with `npm run dev`.
- Colors, fonts, images or global CSS: the component checks above, plus a manual
  contrast and focus check on every surface. Watch the Lighthouse total transfer
  budget (225,000 bytes).
- New routes or required output files: add them to `scripts/validate-build.ts`.
- Anything the deployment changes (SEO head, robots, sitemap, JSON-LD, CMS):
  also run `DEPLOYMENT=dev npm run build` and `DEPLOYMENT=dev npm run validate:build`,
  then rebuild without the variable before the browser tests.
- Docs only: `npm run format` and `npm run lint` (Markdown and spelling).
  Changing `docs/components.md` or `docs/editing-content.md` also needs
  `npm run test:unit`: tests check the catalogue covers every `ui` component
  and the editing guide names every collection by its CMS label.

`npm run test:e2e` and `npm run lighthouse:ci` serve the existing `dist/`; run
`npm run build` first. `npm run quality` runs everything.

## Gotchas

- `getCollection()` and `getEntry()` return nothing under Vitest. Keep content
  reads in `src/content/entries.ts`; unit-test schemas and pure helpers, and
  test sections with the Astro container by mocking `entries.ts`.
- The content loaders check only that fields are present. The accessors in
  `src/content/entries.ts` re-check entries with the `src/lib/` parsers, so
  blank text, duplicate orders or an unknown base city fail the build.
- daisyUI emits CSS for component names that appear as plain words in markup.
  `global.css` excludes unused ones (`alert`, `diff`, `filter`, `list`,
  `loading`, `range`, `status`, `steps`, `toggle`). To adopt one, remove its
  name from `exclude` in the same change, run `npm run lighthouse:ci` and
  record the transfer size it adds in the pull request; the page must stay
  within the 225,000-byte budget and 0 bytes of script files.
- Playwright and Lighthouse use port 4321 by default. Set `PLAYWRIGHT_PORT` for
  Playwright when another preview holds it. The Lighthouse runner always uses
  4321, so make sure nothing else is listening there.
- A content model change changes the CMS form and its labels; update
  [docs/editing-content.md](docs/editing-content.md) to match. `tests/cms.spec.ts` edits
  entries in the built `/admin/` (Chromium only, local repository, GitHub
  blocked) and checks each save is formatted and in model field order.

See the [README](README.md) for setup, deployment and infrastructure, and
[package.json](package.json) for dependency versions and scripts.
