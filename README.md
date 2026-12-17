# Ace Home Exterior Maintenance website

The marketing site for Ace Home Exterior Maintenance, a lawn care and exterior
maintenance business in Roswell, GA, published at
[www.acehomeexterior.com](https://www.acehomeexterior.com). It is one landing page
(header, hero, services with the turf care program, mowing plans, service
areas, a quote form and a footer) plus a custom 404 page.

The project started from a Forge (Astro) scaffold and keeps Forge's quality
checks and Cloudflare Pages deployment. It is a static Astro site using
TypeScript, Tailwind CSS v4 and daisyUI. All copy and business details live in
typed Astro content collections, which the owner edits in Sveltia CMS at
`/admin/`; every save opens a pull request.

Use Node 22.23.4+, 24.15.0+ or 26.x with npm 10.9 or 11 (CI uses Node 26).
Install with `npm ci` and run every command from the repository root. No global
tools are needed.

## Start here

- [AGENTS.md](AGENTS.md): conventions, where to edit and which checks to run for
  each kind of change.
- [Editing content](docs/editing-content.md): how the owner signs in to the CMS
  at `/admin/`, where each part of the page is edited, and how saves are
  reviewed, published and undone.
- [Component catalogue](docs/components.md): the `ui` components, their props
  and examples.
- [Getting started and site content](docs/guides/getting-started.md): local
  development, business details, content collections, sections and the quote
  form.
- [Theme, fonts and accessibility](docs/guides/themes-and-accessibility.md).
- [Quality checks and troubleshooting](docs/guides/quality-and-troubleshooting.md).
- [Branches, the dev site and promotion](docs/guides/branches-and-dev-site.md):
  when to work on `main` or `dev`, the sync pull request, and how to get access
  to the private dev site.
- [Accessibility review](docs/accessibility-checklist.md) and the
  [Lighthouse performance budget](docs/performance-budget.md).
- [Spec 0001](docs/specs/0001-launch-site.md): the launch spec this site
  implements.
- [Infrastructure handoff](#infrastructure-handoff): what the infrastructure
  agent provisions.

## Project layout

| Path                           | What it holds                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------ |
| `src/config/site.ts`           | Canonical URL, language and repository metadata (settings, not content).       |
| `src/config/quote-form.ts`     | `quoteFormMode`, the quote form's submit mode.                                 |
| `src/config/content-models/`   | One content-model definition per collection; `content.config.ts` uses them.    |
| `src/content/`                 | All copy and business details, as Markdown frontmatter, one file per entry.    |
| `src/lib/`                     | Schemas and pure helpers, unit-tested at 100% coverage.                        |
| `src/components/ui/`           | Generic daisyUI components the sections are built from; see the catalogue.     |
| `src/components/sections/`     | Landing-page sections: `Hero`, `Services`, `Plans`, `Areas`, `Quote`.          |
| `src/components/navigation/`   | `Header.astro` and `Footer.astro`.                                             |
| `src/components/seo/`          | Meta tags and `LandscapingBusiness` JSON-LD.                                   |
| `src/layouts/BaseLayout.astro` | Document shell, skip link, landmarks and metadata for every page.              |
| `src/themes/site-theme.ts`     | The single light `ace` daisyUI theme.                                          |
| `src/styles/global.css`        | Font imports, Tailwind and daisyUI setup, global styles.                       |
| `src/assets/`                  | The logo and the build-time icon and social card generator.                    |
| `src/pages/`                   | Home, 404, icons, `robots.txt` and the web manifest.                           |
| `src/integrations/sveltia/`    | The Sveltia CMS configuration and its `/admin/` page.                          |
| `scripts/`                     | Build-output validator and Lighthouse runner.                                  |
| `tests/`                       | Playwright browser, accessibility and SEO tests; `tests/smoke/` for live site. |

## Styling and fonts

There is one light daisyUI theme, `ace`, built from the brand's green, gold and
cream palette in `src/themes/site-theme.ts`. That file also supplies the
browser `theme-color` and the manifest colors. There is no dark theme and no
theme switcher. Use daisyUI semantic classes and the brand colors `text-muted`,
`text-gold` and `text-highlight`; never hard-code hex colors in components. See
the [theme guide](docs/guides/themes-and-accessibility.md) for the color table
and contrast rules.

Headings use Gelasio 700 and body text uses Barlow 400, 600 and 700, bundled
from Fontsource (Latin subset only). The site makes no requests to a remote
font service.

## Quote form

The quote form submit behavior sits behind one switch, `quoteFormMode` in
`src/config/quote-form.ts`. The only mode today is `fallback`: a valid
submission opens a pre-filled email to the business address and the page says
plainly that nothing was sent automatically, with the phone number as a
tap-to-call link. Without JavaScript the form posts to a `mailto:` address. A
later `pages-function` mode will post to a Cloudflare Pages Function protected
by Turnstile; see [Future quote-form backend](#later-quote-form-backend).

## Commands

| Command                  | Purpose                                                         |
| ------------------------ | --------------------------------------------------------------- |
| `npm run dev`            | Start Astro's local development server.                         |
| `npm run build`          | Create the production site in `dist/`.                          |
| `npm run validate:build` | Check required output files and scan generated text.            |
| `npm run preview`        | Serve the production build locally. Run `build` first.          |
| `npm run typecheck`      | Validate TypeScript, Astro components and content.              |
| `npm run format`         | Check formatting with Oxfmt (`format:fix` applies it).          |
| `npm run lint`           | Run code, CSS, Markdown and spelling checks.                    |
| `npm run audit:unused`   | Detect unused files, exports and dependencies with Knip.        |
| `npm run test:unit`      | Run Vitest unit tests (`npm test` is the same).                 |
| `npm run test:coverage`  | Run unit tests and enforce 100% coverage thresholds.            |
| `npm run test:e2e`       | Run Playwright browser and accessibility tests against `dist/`. |
| `npm run test:a11y`      | Run only the axe accessibility suite.                           |
| `npm run lighthouse:ci`  | Enforce Lighthouse scores and transfer budgets against `dist/`. |
| `npm run audit`          | Reject unapproved high-severity dependency vulnerabilities.     |
| `npm run quality:static` | Format, lint, unused-code and type checks.                      |
| `npm run quality:core`   | Static checks, coverage tests, build and output validation.     |
| `npm run quality`        | Everything above plus browser tests and Lighthouse.             |

`npm run test:e2e` and `npm run lighthouse:ci` do not build. They serve the
existing `dist/` with `astro preview` on port 4321, so run `npm run build`
first. Set `PLAYWRIGHT_PORT` to use another port for Playwright, for example
`PLAYWRIGHT_PORT=5432 npm run test:e2e`. The Lighthouse runner always uses
port 4321. Local `test:e2e` runs Chromium, Firefox and WebKit; install them
once with `npx playwright install chromium firefox webkit`.

## Continuous integration

GitHub Actions is the only CI. [`.github/workflows/project.yml`](.github/workflows/project.yml)
runs on pull requests to `main` and `dev`, pushes to `main` and `dev`, a weekly
schedule and manual dispatch. Format, spelling, code, CSS and Markdown linting, unused-code
analysis, type checks and unit coverage run as separate jobs. One production
build follows; build validation, browser tests and Lighthouse test that same
artifact. Pull requests run browser tests in Chromium only and skip Lighthouse;
scheduled and manual runs use all three browsers. The `Validation` job fails if
any needed check fails or is skipped unexpectedly.

On a push to `main`, the deploy job runs after every check passes. It checks
that the Cloudflare project exists as a Direct Upload project with production
branch `main`, then uploads the validated `dist/` with Wrangler (a locked dev
dependency). A Chromium smoke test (`tests/smoke/`) then checks the live site at
`https://www.acehomeexterior.com`. Pull requests get no secrets.

A push to `dev` runs the same checks on the production build, then builds a
second artifact with `DEPLOYMENT=dev`, validates it and runs Lighthouse on it
(every budget except the SEO score, which a `noindex` build fails by design).
The dev deploy job checks that `ace-home-exterior-maintenance-dev` exists as a
Direct Upload project with production branch `dev`, then uploads that artifact
through the `staging` environment. The same smoke test then checks
`https://dev.acehomeexterior.com` through Cloudflare Access, sending the
`CF-Access-Client-Id` and `CF-Access-Client-Secret` headers from the `staging`
secrets `CF_ACCESS_CLIENT_ID` and `CF_ACCESS_CLIENT_SECRET` on every request
(`tests/support/smoke-access.ts`). With those headers set, the check keeps no
Playwright trace, video or HTML report, which could record them, and uploads
only failure screenshots. Pull requests and other branches never run the dev
deploy.

`sync-dev.yml` runs when `main` moves and opens or updates one "Sync main into
dev" pull request, so `dev` picks up small changes, CMS saves and Dependabot
updates; see [branches and the dev site](docs/guides/branches-and-dev-site.md).
It needs the repository setting **Allow GitHub Actions to create and approve
pull requests** (Settings → Actions → General) turned on.

`security.yml` runs CodeQL and dependency review. `automation.yml` runs
Actionlint and Zizmor on workflow changes. Dependabot updates npm packages and
action pins monthly, one grouped pull request per ecosystem (security fixes
are grouped too and arrive when an advisory lands). The labels it uses can be
created once with:

```sh
gh label create dependencies --color 0366d6 --description "Pull requests that update a dependency file" --force
gh label create npm --color cb3837 --description "Pull requests that update npm dependencies" --force
gh label create github-actions --color 2088ff --description "Pull requests that update GitHub Actions dependencies" --force
```

## Infrastructure handoff

This repository owns no cloud resources. The infrastructure agent provisions
the items below; the CI workflow expects them exactly as named.

### Needed now (launch)

| Resource                | Value                                                                                   |
| ----------------------- | --------------------------------------------------------------------------------------- |
| Cloudflare Pages        | Direct Upload project `ace-home-exterior-maintenance` (not Git-integrated).             |
| Production branch       | `main`. The deploy job rejects a project whose production branch differs.               |
| Custom domain           | `www.acehomeexterior.com`, attached to the Pages project.                               |
| Apex redirect           | `acehomeexterior.com` redirects to `https://www.acehomeexterior.com`, keeping the path. |
| `CLOUDFLARE_ACCOUNT_ID` | GitHub Actions secret: the Cloudflare account ID.                                       |
| `CLOUDFLARE_API_TOKEN`  | GitHub Actions secret: an API token with **Cloudflare Pages: Edit**, scoped to account. |

Put both secrets on the GitHub `production` environment (the deploy job uses
it), limited to the `main` branch. Keep them out of pull requests and docs.
The smoke test needs no token, but it expects `www.acehomeexterior.com` to already
serve the Pages project, so set up DNS before the first push to `main`.

### Dev site

| Resource                  | Value                                                                                                 |
| ------------------------- | ----------------------------------------------------------------------------------------------------- |
| Cloudflare Pages          | Direct Upload project `ace-home-exterior-maintenance-dev`, production branch `dev`.                   |
| Custom domain             | `dev.acehomeexterior.com`, behind a Cloudflare Access application with a service-token policy for CI. |
| `staging` environment     | GitHub environment limited to the `dev` branch, holding the secrets below.                            |
| Cloudflare secrets        | `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`, as on `production`.                               |
| `CF_ACCESS_CLIENT_ID`     | The Access service token's client ID; the smoke test sends it as `CF-Access-Client-Id`.               |
| `CF_ACCESS_CLIENT_SECRET` | The Access service token's client secret; the smoke test sends it as `CF-Access-Client-Secret`.       |

The dev smoke job fails at once if either Access secret is missing.

**Keep GitHub Pages off.** This repository is named
`ace-home-exterior-maintenance.github.io`, so turning on GitHub Pages in its
settings would publish it as the organization's GitHub Pages site. The site
deploys only to Cloudflare Pages.

### Later (quote-form backend)

Not needed for launch. When the quote form moves from the `fallback` mode to a
`pages-function` mode, it will need:

| Need                   | Detail                                                                                    |
| ---------------------- | ----------------------------------------------------------------------------------------- |
| Email sending provider | An account with a transactional email provider that can send from the site domain.        |
| Provider secret        | The provider's API key, stored as a Cloudflare Pages secret for the Function.             |
| Turnstile site key     | A Cloudflare Turnstile widget for `acehomeexterior.com`; the public key goes in the page. |
| Turnstile secret key   | The widget's secret, stored as a Cloudflare Pages secret for server-side checks.          |
| Business email         | The business email address, `email` in `business.md`.                                     |

The code side of that change also has to:

- add the mode to `src/config/quote-form.ts` and its handler in
  `src/components/sections/Quote.astro`;
- change the deploy step, which today uploads only `dist/` from a temporary
  directory, so a `functions/` directory is not deployed; and
- revisit the Lighthouse CI script budget, which allows 0 bytes
  of script files, since the Turnstile script would exceed it unless it loads
  only on interaction.

## Canonical URL

`site.url` in `src/config/site.ts` is the production canonical URL
(`https://www.acehomeexterior.com`). `PUBLIC_SITE_URL` overrides it at build time.
Astro derives the deployment base path from it, so an origin-only URL means no
path prefix.

The build also writes the sitemap, `robots.txt` and the web manifest, and
generates the favicon, Apple touch icon, manifest icons and 1200x630 social card
from `src/assets/ace-logo.png`. The home page carries `LandscapingBusiness`
JSON-LD whose `areaServed` comes from the areas collection.

`src/config/security.ts` can enable a generated `/.well-known/security.txt`. It
is off (`undefined`) today.

Every page includes a `generator` meta tag with the value
`Forge by RM Industries`; remove it from `src/components/seo/SeoHead.astro` if
it isn't wanted.

## Dev build mode

The `DEPLOYMENT` build environment variable names the deployment a build is
for. `src/config/deployment.ts` resolves it once, and the SEO head, JSON-LD,
`robots.txt`, sitemap and `/admin/` route all read that resolved setting.

| `DEPLOYMENT`          | Build                                                                                                                                              |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| unset or `production` | Today's public site. Local dev, pull request builds and the production deploy leave it unset.                                                      |
| `dev`                 | A private preview: every page is `noindex, nofollow`, `robots.txt` disallows everything, and there is no sitemap, JSON-LD, `/admin/` or CMS asset. |

Only the dev deploy job sets `DEPLOYMENT=dev`. Any other value fails the
build. `npm run validate:build` reads the same variable, so run it with the
value the build used: it fails a dev artifact that is indexable or ships the
CMS. To try a dev build locally:

```sh
DEPLOYMENT=dev npm run build && DEPLOYMENT=dev npm run validate:build
```
