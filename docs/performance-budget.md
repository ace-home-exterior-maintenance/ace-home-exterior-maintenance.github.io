# Lighthouse performance budget

Lighthouse CI protects the site's public-page baseline. Run
`npm run lighthouse:ci` after changes that can affect rendering, assets,
metadata, or client behavior. The command does not build: run `npm run build`
first. It collects three reports per route from Astro's preview server on port
4321 and evaluates the median result. The typed runner derives Astro's optional deployment base from
`astro.config.ts`, ensuring project-path assets and routes are measured at
their production-relative locations.

## Enforced routes

- `/`, the landing page with every section.

The site has no other content pages. The runner would also audit a
section index page and one of its child pages if the build ever contained
such a pair. The custom 404 page reuses the same public layout
with a smaller resource profile and remains covered by browser and
accessibility tests.

## Category thresholds

| Category       | Minimum |
| -------------- | ------: |
| Performance    |      90 |
| Accessibility  |     100 |
| Best practices |      95 |
| SEO            |      95 |

Accessibility remains at 100 because FGE-063 separately enforces serious and
critical axe findings. The other thresholds allow ordinary Lighthouse runtime
variance while still failing a meaningful regression.

## Transfer budgets

| Resource | Maximum bytes | Rationale                                                      |
| -------- | ------------: | -------------------------------------------------------------- |
| Script   |             0 | Client JavaScript is inline in the HTML; no script files load. |
| Total    |       125,000 | Measured at 122,844 bytes; about 2% headroom.                  |

The 2026-12-08 baseline for the launched landing page used Lighthouse 13.6.0
and three local Chromium runs. Every run scored 95 performance and 100 for
accessibility, best practices, and SEO. Script transfer was zero bytes. Total
transfer was stable at 122,844 bytes: fonts 88,880, CSS 9,643, HTML 6,841 and
images 4,732.

The budget (set for the Forge starter at 125,000 bytes) is nearly used. Fonts
are most of it, so avoid new font weights, put photos through `astro:assets`,
and keep unused daisyUI components in the `exclude` list in
`src/styles/global.css`. A future Turnstile widget on the quote form loads a
script file, which the 0-byte script budget rejects; that change needs a
reviewed budget revision or a widget loaded only on interaction. Do not raise a threshold
or exclude a route merely to make CI pass. If a product requirement deliberately
changes the budget, record the new three-run measurements, explain the user
benefit and cost, and review the change in its pull request.

## Dependency note

The template uses `@lhci/cli` `^0.16.1`. Version 0.16.1 pins Lighthouse 13.6.0. Forge keeps that upstream-tested
dependency graph instead of overriding Lighthouse or its transitive
dependencies independently. Upgrade the top-level Lighthouse CI package when a
release supports a newer Lighthouse runtime, then repeat the three-run
collection and assertion compatibility checks.
