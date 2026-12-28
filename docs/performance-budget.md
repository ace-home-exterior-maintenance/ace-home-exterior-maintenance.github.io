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

The `/admin/` route is intentionally excluded: it loads the pinned third-party
Sveltia editor for the site owner, not visitors. Its script bundle is referenced
only from that page, and a browser test checks that public pages load no script
files.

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

A build that isn't indexable, such as the dev site (`DEPLOYMENT=dev`), skips
the SEO assertion. Every page in it is `noindex, nofollow` on purpose, and
Lighthouse marks that as an SEO failure, so the score says nothing about the
page. `scripts/run-lighthouse.ts` turns the assertion off for those builds;
the other categories and the transfer budgets still apply.

## Transfer budgets

| Resource | Maximum bytes | Rationale                                                      |
| -------- | ------------: | -------------------------------------------------------------- |
| Script   |             0 | Client JavaScript is inline in the HTML; no script files load. |
| Total    |       225,000 | The lawn mowing photo; see the 2026-12-15 revision.            |

The 2026-12-08 baseline for the launched landing page used Lighthouse 13.6.0
and three local Chromium runs. Every run scored 95 performance and 100 for
accessibility, best practices, and SEO. Script transfer was zero bytes. Total
transfer was stable at 122,844 bytes: fonts 88,880, CSS 9,643, HTML 6,841 and
images 4,732.

### Revision: 2026-12-09, 125,000 to 150,000 bytes

Spec #18 rebuilds the page from a `ui` component library that wraps daisyUI
(navbar, dropdown, menu, collapse, card, badge, fieldset and inputs, footer).
The Forge starter's 125,000-byte budget left about 2,000 bytes, too little for
the component CSS those changes add (the `menu` and `collapse` components alone
are tens of kilobytes before Tailwind drops unused selectors). Fonts stay the
largest cost at 88,880 bytes, and the self-hosted fonts are what keep the page
fast and private, so the budget rises instead of the font set shrinking. The
script-file budget stays at 0 bytes.

Three local Chromium runs with Lighthouse 13.6.0, each identical:

| Build                                        |   Total |  Fonts |    CSS |  HTML | Images |  Other |
| -------------------------------------------- | ------: | -----: | -----: | ----: | -----: | -----: |
| Before (launched page, `components-cms` tip) | 123,302 | 88,880 |  9,889 | 7,053 |  4,732 | 12,748 |
| After the component foundation (#20)         | 123,759 | 88,880 | 10,344 | 7,055 |  4,732 | 12,748 |
| After the header and footer (#21)            | 126,897 | 88,880 | 13,032 | 7,505 |  4,732 | 12,748 |
| Final branch with review fixes, 2026-12-09   | 128,057 | 88,880 | 14,213 | 7,484 |  4,732 | 12,748 |

Every run scored 95 performance and 100 for accessibility, best practices and
SEO, with zero script bytes. The foundation adds 457 bytes of CSS for the
button, badge and card modifiers its components can emit. The 26,241 bytes of
headroom are for the section tickets; each records the transfer it adds.
The header and footer (#21), measured on top of #19, #22 and #24 (124,168
bytes), add 2,729 bytes: 2,488 of CSS, mostly daisyUI `menu`, and 241 of HTML.

The other tickets, each measured against the branch it was built on:

| Ticket                                      | Transfer change                                                  |
| ------------------------------------------- | ---------------------------------------------------------------- |
| Hero and service areas (#22)                | +57 bytes                                                        |
| Services and plans (#23)                    | CSS +926, HTML +33; adopts daisyUI `collapse`                    |
| Quote form (#24)                            | CSS +114 from adopting daisyUI `label`, HTML +228                |
| Sveltia CMS (#25)                           | No change to the public page; `alert` and `filter` stay excluded |
| Editing guide and component catalogue (#26) | Docs only                                                        |

The final branch, with the review fixes, was measured on 2026-12-09 with three
local Chromium runs of Lighthouse 13.6.0: 128,057 bytes in every run (row
above), with zero script bytes, 21,943 bytes under the budget. Performance
scored 100, 95 and 95, and accessibility, best practices and SEO 100.

### Revision: 2026-12-15, 150,000 to 225,000 bytes

Issue #17 puts a real photo of a striped lawn in the main service card, where
the mock-up had a placeholder. It goes through `astro:assets` `<Picture>`:
AVIF and WebP at 400, 640, 800 and 1,000 pixels wide, quality 50 in both
formats, explicit width and height, and lazy loading. Lighthouse's mobile
profile (412 pixels at 1.75x) still loads it, choosing the 800-pixel AVIF:
87,575 bytes. The page without it was 128,403 bytes, so it couldn't fit the
remaining 21,597 bytes. An 800-pixel AVIF small enough to fit needs quality 20,
which visibly smears the trees and grass. A real photo of the work is the
point of the card, so the budget rises instead, and the photo keeps
Astro's responsive, modern-format output.

Three local Chromium runs with Lighthouse 13.8.0, each identical:

| Build                      |   Total | Images |  Fonts |    CSS |  HTML |  Other |
| -------------------------- | ------: | -----: | -----: | -----: | ----: | -----: |
| Before (no photo)          | 128,403 |  4,732 | 88,880 | 14,268 | 7,775 | 12,748 |
| With the lawn mowing photo | 215,981 | 92,307 | 88,880 | 14,268 | 7,778 | 12,748 |

Every run scored 93 performance (the threshold is 90) and 100 for
accessibility, best practices and SEO, with zero script bytes. That leaves
9,019 bytes of headroom. A second photo, or a larger one, needs its own
reviewed revision.

The budget is still finite. Fonts are most of it, so avoid new font weights,
put photos through `astro:assets`, and keep unused daisyUI components in the
`exclude` list in `src/styles/global.css` until a component adopts them. A
future Turnstile widget on the quote form loads a script file, which the
0-byte script budget rejects; that change needs a reviewed budget revision or a
widget loaded only on interaction. Do not raise a threshold or exclude a route
merely to make CI pass. If a product requirement deliberately changes the
budget, record the new three-run measurements, explain the user benefit and
cost, and review the change in its pull request.

## Dependency note

The template uses `@lhci/cli` `^0.16.1`. Version 0.16.1 pins Lighthouse 13.6.0. Forge keeps that upstream-tested
dependency graph instead of overriding Lighthouse or its transitive
dependencies independently. Upgrade the top-level Lighthouse CI package when a
release supports a newer Lighthouse runtime, then repeat the three-run
collection and assertion compatibility checks.
