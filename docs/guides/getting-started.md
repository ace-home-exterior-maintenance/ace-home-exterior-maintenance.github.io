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

## Content

All copy and business details are content: Markdown files with YAML
frontmatter under `src/content/`. Each collection is defined once, as a model
in `src/config/content-models/` built with `@rm-industries/content-model`;
`src/content.config.ts` turns the models into Astro collections, so a missing
file or field fails the build. The models list fields only; stricter rules
(trimmed, non-blank text, slugs, the phone number's 10 digits) and list-level
rules live in `src/lib/content/` and `src/lib/service-areas.ts`, and the
accessors in `src/content/entries.ts` (`getBusiness()`, `getSection()`,
`getServices()`, `getPlans()`, `getProcessSteps()`, `getServiceAreas()`)
apply them when a component reads content. The owner edits the same files in
the CMS at `/admin/`; [editing content](../editing-content.md) maps each part
of the page to its collection, file and CMS screen.

| Collection      | Files                                | Used by                                        |
| --------------- | ------------------------------------ | ---------------------------------------------- |
| `business`      | `src/content/business.md` (one file) | Header, footer, hero, quote form, SEO, JSON-LD |
| `sections`      | `src/content/sections/<section>.md`  | The section with that name                     |
| `services`      | `src/content/services/*.md`          | `Services`, `Quote`                            |
| `plans`         | `src/content/plans/*.md`             | `Plans`, `Quote`                               |
| `process-steps` | `src/content/process-steps/*.md`     | `Plans`                                        |
| `areas`         | `src/content/areas/*.md`             | `Areas`, the footer, SEO, JSON-LD              |

- **Business.** `name`, `phone`, `email`, `baseCity` (the file name of an
  area, for example `roswell`) and the home page `title` and `description`.
  `defineBusiness()` derives `phoneHref`, `phoneInternational`, the base city's
  name and `region`, `nearbyAreas` (for example `Roswell, Alpharetta, Milton
  and nearby`) and `otherAreas` (every other area as an English list). The
  email address is a placeholder marked `TODO: confirm` in `business.md`;
  confirming it (#15) is a content edit.
- **Sections.** One named file per section: `header` (navigation links and
  the menu button label), `hero`, `services`, `plans`, `areas`, `quote` (also
  the form's field labels and error messages) and `footer`. Copy may use
  placeholders: `{name}`, `{phone}`, `{email}`, `{baseCity}`, `{region}`,
  `{nearbyAreas}` and `{otherAreas}` everywhere, and `{count}` (rounds),
  `{plan}` (plan name) or `{year}` where a field's help says so. An unknown
  placeholder fails the build.
- **Services.** One file per service; the file name is the entry id. Each has
  a `title`, `summary`, `order` and an `icon` from `serviceIcons`. Lawn mowing
  is `featured`. A service with `quoteService` (`value` and `label`) appears in
  the quote form's service list. `turf-care.md` also holds `details` and the
  dated treatment `rounds` shown in the turf care panel. At most one service
  has rounds.
- **Plans.** Weekly and biweekly mowing plans with `name`, optional `badge`
  (the featured card), `visitsSummary`, `inclusions`, `service` (the quote form
  value) and `order`. Plan buttons link to `/?service=<service>#quote`.
- **Process steps.** The "How it works" list under the plans.
- **Areas.** The cities served, with `name`, `state` and `order`.

Every folder collection is ordered by its `order` field; services, plans and
process steps need unique orders. Settings that aren't content (the canonical
`url`, language and repository metadata) stay in `src/config/site.ts`, and
`PUBLIC_SITE_URL` overrides `url` at build time. Pass internal links through
`resolveSiteHref()` from `src/lib/paths.ts`.

## Landing-page sections

`src/pages/index.astro` composes the sections from `src/components/sections/`
inside `BaseLayout`, in this order:

1. `Hero.astro` (`#top`): the page's only `h1`, the "Request a proposal" link,
   the phone link and the trust strip.
2. `Services.astro` (`#services`): the featured mowing card, the other service
   cards and the turf care rounds in a `Collapse` (a native `<details>`).
   `ServiceIcon.astro` draws the icons.
3. `Plans.astro` (`#plans`): plan cards and the process steps.
4. `Areas.astro` (`#areas`): the green "Where we work" band.
5. `Quote.astro` (`#quote`): the proposal request form.

The header and footer come from `src/components/navigation/`. The section ids
are linked from the navigation, plan buttons and the turf care panel, so keep
them stable. Sections are built from the `ui` library (`Section`, `HeroBanner`,
`Card`, `Badge`, `Collapse`, `FormField` and others; see the
[component catalogue](../components.md)) and take every word from content. To
add a section:

1. add a named file and its fields to `sectionsModel` in
   `src/config/content-models/sections.ts`, and write
   `src/content/sections/<name>.md`;
2. create a component in `src/components/sections/` that reads it with
   `getSection('<name>')` and wraps its body in `Section`, which labels the
   `<section>` with its `h2`;
3. add one import and one tag to `index.astro`; and
4. add the section to [editing content](../editing-content.md).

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
