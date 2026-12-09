# Getting started and site content

This guide covers local development and where each piece of the site's content
lives. Run every command from the repository root.

## Install and start the site

Use a Node.js and npm version from the `engines` field in `package.json`, then
install from the committed lockfile:

```sh
npm ci
npm run dev
```

Astro prints the local address, normally `http://localhost:4321`. Stop the
server with `Control+C`. Use `npm install <package>` only when deliberately
changing dependencies, and commit `package.json` and `package-lock.json`
together.

## Business details and navigation

`src/config/site.ts` exports `site`, validated by `defineSiteConfig()`:

- `name`, `title` (the home page `<title>`) and `description`;
- `url`, the production canonical URL. `PUBLIC_SITE_URL` overrides it at build
  time;
- `business`: `phone` and `email`. The config derives `phoneHref` (`tel:`
  link) and `phoneInternational` (for structured data) from `phone`, and
  `baseCity`, `region`, `serviceAreaSummary` (the footer sentence) and
  `nearbyAreas` (the hero and description phrase) from `src/content/areas.json`,
  so the title, description, hero and footer follow the areas list;
- `promises`: the short promises in the strip under the hero;
- `navigation`: the header links to the page sections (`/#services`,
  `/#plans`, `/#areas`, `/#quote`).

Components read these values instead of repeating them. Pass internal links
through `resolveSiteHref()` from `src/lib/paths.ts`. The email address is a
placeholder marked `TODO: confirm` until the business confirms it.

## Content collections

`src/content.config.ts` defines four Astro content collections. Each entry is
validated against a Zod schema at build time, so a typo fails the build.

| Collection     | Data                             | Schema                                            | Used by             |
| -------------- | -------------------------------- | ------------------------------------------------- | ------------------- |
| `services`     | `src/content/services/*.yaml`    | `serviceSchema` in `src/lib/content/services.ts`  | `Services`, `Quote` |
| `plans`        | `src/content/plans.json`         | `planSchema` in `src/lib/content/plans.ts`        | `Plans`, `Quote`    |
| `processSteps` | `src/content/process-steps.json` | `processStepSchema` in `src/lib/content/plans.ts` | `Plans`             |
| `areas`        | `src/content/areas.json`         | `areaSchema` in `src/lib/service-areas.ts`        | `Areas`, JSON-LD    |

- **Services.** One YAML file per service; the file name is the entry id. Each
  has a `title`, `summary`, `order` and an `icon` from `serviceIcons`. Lawn
  mowing is `featured`. A service with `quoteService` (`value` and `label`)
  appears in the quote form's service list. `turf-care.yaml` also holds
  `details` and the dated treatment `rounds` shown in the turf care panel.
- **Plans.** Weekly and biweekly mowing plans with `name`, optional `badge`
  (the featured card), `visitsSummary`, `inclusions`, `service` (the quote form
  value) and `order`. Plan buttons link to `/?service=<service>#quote`.
- **Process steps.** The "How it works" list under the plans.
- **Areas.** The cities served, in `order`. Exactly one area has
  `baseCity: true`; `getServiceAreas()` in `src/content/areas.ts` enforces it
  and returns the sorted list.

Components check list-level rules (unique `order`, unique quote values) with
helpers such as `parsePlans()`, `parseServices()` and `quoteServiceOptions()`,
because the content loaders only log errors thrown inside them.

## Landing-page sections

`src/pages/index.astro` composes the sections from `src/components/sections/`
inside `BaseLayout`, in this order:

1. `Hero.astro` (`#top`): the page's only `h1`, the "Request a proposal" link,
   the phone link and the trust strip.
2. `Services.astro` (`#services`): the featured mowing card, the other service
   cards and the turf care rounds panel, opened by a disclosure button.
   `ServiceIcon.astro` draws the icons.
3. `Plans.astro` (`#plans`): plan cards and the process steps.
4. `Areas.astro` (`#areas`): the green "Where we work" band.
5. `Quote.astro` (`#quote`): the proposal request form.

The header and footer come from `src/components/navigation/`. The section ids
are linked from the navigation, plan buttons and the turf care panel, so keep
them stable. To add a section, create a component in `src/components/sections/`
with an `h2` that labels its `<section>`, then add one import and one tag to
`index.astro`.

## Quote form

`quoteFormMode` in `src/config/quote-form.ts` is the single switch for how the
form submits. The form gets it as `data-mode`, and the inline script in
`Quote.astro` calls the matching handler.

The fields are defined once, in `quoteFields` in `src/lib/quote-form.ts`
(name, label, control, type, autocomplete, whether it is required, and its
validation pattern and message). `Quote.astro` renders the form from that list,
and the `QuoteRequest` type, `collectQuoteRequest()` and the email body follow
it, so adding a field means adding one entry.

The only mode today is `fallback`. After client-side validation it builds a
`mailto:` link with `buildQuoteMailto()`, shows a status message saying the
request hasn't been sent yet and that the email app should open with the
details (with links to call and to reopen the email), and opens the email. Without JavaScript the form posts
plain text to the business email address.

The service select lists the plans first, then services that have
`quoteService`, then "Something else". A `?service=<value>` query string
preselects a matching option.

To add a Cloudflare Pages Function backend later, add `'pages-function'` to
`QuoteFormMode`, add its handler in `Quote.astro` (the `submit` map is typed by
the mode, so type checks fail until it exists) and set `quoteFormMode`. The
[README](../../README.md#later-quote-form-backend) lists the infrastructure it
needs.

## Logo and generated images

Replace `src/assets/ace-logo.png` to change the logo. `src/assets/brand-images.ts`
generates the favicon, Apple touch icon, manifest icons and 1200x630 social card
from it at build time, served by `src/pages/[brandImage].png.ts`. The project
has no `public/` directory. Put new photos through `astro:assets` `<Image>` to
keep the page within its transfer budget.

## Add a page

Create an Astro file under `src/pages/` and wrap it in the shared layout:

```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
---

<BaseLayout title="Privacy" description="How Ace Home Exterior Maintenance handles your information.">
  <h1>Privacy</h1>
</BaseLayout>
```

Do not add another `main` element: `BaseLayout` already supplies the document
shell, skip link, landmarks, metadata, header and footer. Add the route to
`scripts/validate-build.ts` if it is part of the public contract.

## Verify a change

```sh
npm run quality:core
npm run test:e2e
```

See [AGENTS.md](../../AGENTS.md#checks-by-change) for the checks each kind of
change needs. Continue with [theme, fonts and accessibility](themes-and-accessibility.md).
