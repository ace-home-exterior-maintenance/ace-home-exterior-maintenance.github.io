# Spec 0001: Launch the Ace Home Exterior Maintenance site

Status: implemented on the `launch-site` branch (local; file as a GitHub issue once the repository exists)

## Problem Statement

Ace Home Exterior Maintenance is a lawn care and exterior maintenance business
in Roswell, GA. It needs a fast, accessible, credible website at
`acehomeexterior.com`. The site should show homeowners what the business does,
how its flat monthly mowing plans work and where it operates, and make it easy
to call or ask for a proposal. A one-file HTML mock-up exists as design
inspiration, but it uses inline styles, its quote form sends nothing, and it has
no build, tests or deployment. The repository is currently an unmodified Forge
scaffold that still carries a blog, a CMS, a content-model package and
Catppuccin themes the business doesn't need.

## Solution

Turn the Forge scaffold into a single-page marketing site that keeps Forge's
quality checks and Cloudflare Pages deployment:

- Remove Sveltia CMS, the `@rm-industries/content-model` package, the starter
  blog, the about page, the RSS feed and the Catppuccin themes.
- Add one light-only custom daisyUI theme built from the inspiration's colors,
  with Gelasio for headings and Barlow for body text, served from the site
  itself.
- Build a landing page with a header, hero, services with the turf care
  program, mowing plans, service areas, a quote form, and a footer.
- Keep all business content (services, turf rounds, plans, areas, contact
  details) in typed Astro content collections or config files in the
  repository.
- Ship the quote form's full user interface now. Until a backend exists, it
  falls back to the phone number or a pre-filled email.
- Deploy production from `main` to the Cloudflare Pages project
  `ace-home-exterior-maintenance`. The separate infrastructure repository owns
  the Cloudflare resources.

## User Stories

1. As a homeowner, I want to see right away what Ace does and where, so that I
   know within seconds whether they can help me.
2. As a homeowner, I want to see the company name and logo clearly, so that I
   can trust I'm on the real business's site.
3. As a homeowner on my phone, I want a tap-to-call phone number in the header,
   so that I can call without hunting for it.
4. As a homeowner, I want a clear "Request a proposal" call to action in the
   hero, so that I can start the process straight away.
5. As a homeowner, I want a list of every service (mowing, turf care, pressure
   washing, mulch and pine straw, leaf removal, window cleaning, debris
   cleanup), so that I know everything they can handle.
6. As a homeowner, I want a short description of each service, so that I
   understand what's included.
7. As a homeowner interested in turf care, I want to expand and collapse the
   list of the 9 treatment rounds, so that I can see the details without the
   page getting cluttered.
8. As a homeowner, I want to compare the Weekly and Biweekly mowing plans side
   by side, so that I can choose the right frequency.
9. As a homeowner, I want to see roughly how many visits a year each plan
   includes and what each visit covers, so that I understand the value.
10. As a homeowner, I want to know plans are one flat monthly bill priced by
    property, so that I'm not surprised by billing.
11. As a homeowner, I want "Request a weekly proposal" and "Request a biweekly
    proposal" buttons that take me to the form with that plan already selected,
    so that I don't have to re-enter my choice.
12. As a homeowner, I want to see the three-step process (free walk-through,
    written proposal, one flat bill), so that I know what happens after I ask.
13. As a homeowner, I want to see the list of communities they serve (Roswell,
    Alpharetta, Milton, Sandy Springs, Johns Creek, Canton, Woodstock), so that
    I know whether my address is covered.
14. As a homeowner, I want a proposal form asking for my name, contact details,
    address and the service I want, so that Ace has what it needs to follow up.
15. As a homeowner, I want the form to tell me clearly what happens when I
    submit it (for now, that I'll be connected by phone or email), so that I'm
    never left thinking a request was sent when it wasn't.
16. As a homeowner using a keyboard or screen reader, I want every section,
    menu, toggle and form field to be reachable and properly labelled, so that I
    can use the site without a mouse or sight.
17. As a homeowner on a slow mobile connection, I want the page to load quickly,
    so that I don't give up.
18. As a homeowner, I want in-page navigation links (Services, Plans, Areas,
    Request a proposal), so that I can jump to what I care about.
19. As a homeowner, I want the layout to work on phones, tablets and desktops,
    so that it's easy to read on any device.
20. As the business owner, I want the site to look like the approved mock-up
    (green, gold and cream, with Gelasio and Barlow), so that it matches my
    brand.
21. As the business owner, I want the page to show up for searches like "lawn
    care Roswell GA", so that local customers find me.
22. As the business owner, I want correct page titles, descriptions, a canonical
    URL, social sharing images and local-business structured data, so that
    search engines and link previews show the business accurately.
23. As a developer, I want all business content in typed content files with
    schemas, so that changing copy, prices or areas is a data edit that fails
    the build if it's malformed.
24. As a developer, I want the CMS, the content-model package and the blog
    removed completely, so that the repository has no dead code or unused
    dependencies.
25. As a developer, I want one theme module that defines the light daisyUI
    theme, so that colors are changed in one place and the accessibility checks
    enforce contrast.
26. As a developer, I want Forge's lint, typecheck, unit, build-validation,
    browser, accessibility and Lighthouse checks to pass, so that quality is
    enforced in CI.
27. As a developer, I want `AGENTS.md` and the docs to describe this site,
    without the CMS, articles or Catppuccin guidance, so that future agents
    follow the right conventions.
28. As the infrastructure agent, I want the README to state the Cloudflare Pages
    project name, required CI secrets, production branch and custom domain, so
    that I can provision matching resources.
29. As the infrastructure agent, I want the future quote-form needs (an email
    sender, a Turnstile site key and secret) written down, so that I can plan
    for them.
30. As a developer, I want the quote form's submit behavior to sit behind a
    single switch, so that adding the Pages Function backend later changes one
    place.

## Implementation Decisions

- **Repository and deploy.** Standalone Forge (Astro) site at the repository
  root, on branch `main`. The GitHub repository is
  `ace-home-exterior-maintenance/ace-home-exterior-maintenance.github.io`.
  GitHub Actions is the only CI. The generated Cloudflare Pages deploy and
  deployed-site smoke jobs stay as generated: production deploys from `main` to
  Pages project `ace-home-exterior-maintenance`, and the smoke tests run
  against `https://acehomeexterior.com`. No GitHub Pages deployment; remove the
  leftover GitHub Pages doc.
- **Infrastructure contract.** The infrastructure repository creates the Pages
  Direct Upload project (production branch `main`), attaches the custom domain
  `acehomeexterior.com`, redirects `www` to the bare domain, and supplies the CI
  secrets `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` (Pages Edit, scoped
  to the account). This repository owns none of those resources.
- **Removals.**
  - Sveltia CMS: the admin route, integration, preview and formatter scripts,
    the CMS formatting browser test, and Sveltia mentions in configs, docs and
    Dependabot.
  - The `@rm-industries/content-model` package and the content-model registry.
  - The articles collection and its routes, the about page, the RSS feed and
    the starter article content.
  - The Catppuccin palette and its light/dark theme switching.
  - Navigation and site config entries pointing at removed routes.
  - The 404 page stays, restyled.
- **Theme.** One light-only custom daisyUI theme, set as the default, from the
  inspiration's colors:
  - primary green `#2A5A36`
  - accent gold `#C9A24A`, with light gold `#F3D98A` for highlights on green
  - cream base `#FBF8EF`, with a sage alternate surface `#EEF2EA`
  - borders `#DDE4D6`
  - ink `#1B1F1C`, with muted text `#4A5A4F`
  - dark gold `#8A6A1F` for gold text on light backgrounds

  No dark theme and no `prefers-color-scheme: dark` styling. The browser
  `theme-color` comes from the same theme module. Where an exact color fails
  WCAG AA contrast, adjust it to pass rather than copying it.

- **Fonts.** Gelasio (500–700) for headings and Barlow (400–700) for body text,
  served from the site via Fontsource packages. No requests to Google Fonts.
- **Content.**
  - Plain Astro content collections, checked by schema, for services (including
    the turf care program and its rounds), mowing plans, process steps and
    service areas.
  - Business identity (name, phone, email, base city, canonical URL) lives in
    the existing site config.
  - The starting copy is taken from the inspiration file and treated as
    approved content. Anything that looks like a placeholder gets a TODO marker
    in the content file.
- **Page composition.** The landing page uses the base layout plus one
  component per section: header and nav, hero, services (with the turf rounds
  disclosure), plans (with process steps), service areas, quote form, and
  footer. Components take typed props from the collections and use daisyUI
  components and semantic theme classes instead of hard-coded colors. The
  inspiration's inline-style markup is not copied.
- **Client-side scripts.** Only for:
  - the mobile nav menu
  - the turf rounds disclosure (uses `aria-expanded` and the native `hidden`
    attribute, or `<details>` where that works)
  - pre-selecting the service in the form from a plan or service button (via a
    URL fragment or query parameter, so it also works when linked to directly)
  - the quote form's submit behavior
- **Quote form.**
  - Fields: name, phone, email, street address, service (the inspiration's
    options: weekly mowing, biweekly mowing, turf care program, pressure
    washing, mulch or pine straw, leaf removal, window cleaning, something
    else), and a message.
  - Uses native HTML validation with visible labels and error text linked to
    each field.
  - Submit behavior sits behind one form mode setting. The only mode
    implemented now is "fallback": submitting builds a pre-filled `mailto:`
    link and shows a clear message, with the phone number as a tap-to-call
    link.
  - A later mode, "pages-function", will post to a Cloudflare Pages Function
    protected by Turnstile.
  - The form never claims a request was sent unless it actually was.
- **SEO.**
  - Page title and description based on the inspiration ("Ace Home Exterior
    Maintenance | Lawn Care in Roswell, GA").
  - Canonical URL, Open Graph and Twitter tags, and a social image made from
    the logo.
  - `LocalBusiness`/`LandscapingBusiness` JSON-LD listing the served cities as
    `areaServed` and the phone number.
  - Sitemap and `robots.txt` as Forge generates them.
- **Assets.** `ace-logo.png` from the inspiration is optimized with Astro's
  image pipeline and used for the header, favicon, web manifest icons and the
  social image.
- **Docs.** Update `AGENTS.md`, `README.md` and `docs/guides` so they describe
  this site:
  - content collections instead of CMS or articles
  - the single light theme
  - Cloudflare deployment

  Add a README section for the infrastructure agent covering the
  infrastructure contract above and the future form secrets.

- **Commits.** The untouched scaffold is already committed. Then one commit for
  removals, one for the theme and fonts, one for content and the page, and one
  for the docs. Forge's checks pass at every commit.

## Testing Decisions

- **What makes a good test here.** Test what a visitor experiences on the built
  site: rendered content, roles, labels, keyboard behavior and the URLs links
  point to. Don't assert on component internals, class names or markup
  structure.
- **Main check: Playwright against the built site.**
  - Forge's existing accessibility suite (axe, WCAG 2.2 AA, no serious or
    critical violations) and its route and landmark checks run against every
    built page. With the dark theme gone, the accessibility suite runs in
    light mode only.
  - A new landing-page browser test checks:
    - Each section is present and reachable from the nav.
    - The phone link is `tel:7707159157`.
    - The turf rounds disclosure toggles, and `aria-expanded` changes with it.
    - Each plan or service button lands on the form with the matching service
      selected.
    - In fallback mode, submitting a valid form produces the right pre-filled
      `mailto:` link and the honest status message.
    - Submitting an invalid form shows the field errors.
    - The service-area list is rendered from content.
    - The JSON-LD is present and parses.
- **Unit tests (Vitest), limited to:**
  - The content collection schemas: valid entries parse; missing or malformed
    fields are rejected.
  - The theme module: one default light theme; `theme-color` matches the
    theme's base color.

  The theme test replaces `site-theme.test.ts`, which follows the same
  pattern.

- **Build and quality checks.** Forge's build validation, Lighthouse
  performance budget, lint (code, CSS, Markdown, spelling), format, typecheck
  and unused-dependency audit all pass. Add business words such as "Gelasio",
  "Barlow" and city names to the spelling dictionary.
- **After deploy.** Forge's generated smoke test runs in CI against
  `https://acehomeexterior.com` once the infrastructure side is live. It isn't
  required to pass locally.
- **Tests removed.** The Sveltia config, preview and formatter unit tests, the
  CMS formatting browser test, and the articles and content-model tests go
  along with the code they cover.

## Out of Scope

- A working quote-form backend (Pages Function, email delivery, Turnstile).
  Only the switch for it and the documented requirements are in scope.
- Any CMS or in-browser content editing.
- Dark mode.
- Separate pages per service or per city, a blog, and testimonials or reviews.
  The content structure should make these easy to add later.
- A staging or preview environment.
- Cloudflare resources, DNS, the custom domain, the `www` redirect and CI
  secrets. These belong to the infrastructure repository.
- Pushing to GitHub. Development stays local until the repository exists and
  pushing is approved.
- Analytics and cookie consent.

## Further Notes

- The inspiration file and logo come from `AHEM-Website.zip`. Copy the logo
  into the repository. Use the HTML only as a reference for content and design.
- `create-forge` was run as version 2.2.0 on Node 26. CI uses Node 26.
- The name `*.github.io` would make this the organization's GitHub Pages site
  if Pages were ever turned on in the repository settings. Keep Pages off.
- Related decisions are recorded in the conversation that produced this spec.
  If a later decision deserves a durable record, write it as an ADR under
  `docs/`.
