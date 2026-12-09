# Themes and accessibility

The site ships one light daisyUI theme, `ace`, bundled fonts, semantic layout
components, keyboard navigation, reduced-motion behavior, and automated
accessibility checks. Customization must preserve those user-facing guarantees.

## The theme

`src/themes/site-theme.ts` defines the only theme and the browser
`theme-color`. `src/themes/ace.daisyui.ts` registers it with daisyUI, and
`src/components/theme/ThemeHead.astro` emits the `theme-color` meta tag. There is
no dark theme, no theme control and no `prefers-color-scheme: dark` styling.

## Change colors

Change colors only in `src/themes/site-theme.ts`, never in Astro components.
Keep `src/themes/site-theme.test.ts` passing: it requires exactly one default
light theme whose base color is the `theme-color`. Every color pair must pass
WCAG AA contrast; adjust a brand color rather than ship a failing pair.

Prefer daisyUI component classes and semantic colors in templates, plus the
brand colors `text-muted`, `text-gold` and `text-highlight`. Use Tailwind
utilities for layout, and keep ordinary CSS in `src/styles/global.css` or
`src/styles/print.css`.

After changing a color, inspect text, links, controls and focus indicators on
every surface. Then run:

```sh
npm run lint:css
npm run test:e2e
npm run lighthouse:ci
```

## Fonts

Gelasio (headings, 500 to 700) and Barlow (body, 400 to 700) are installed
through Fontsource and imported by `src/styles/global.css` (Latin subset only);
no remote font service is used. Import only weights the site uses. Run
`npm run build` after changing fonts. Missing weights fail at build time;
unexpected transfer growth fails the Lighthouse budget.

## Preserve layout semantics

- Wrap pages in `src/layouts/BaseLayout.astro`.
- Keep one level-one heading that identifies each page.
- Do not add a second `main` landmark inside the layout.
- Use real links and buttons rather than clickable generic elements.
- Preserve the skip link, visible focus states, current-page indication, and
  named navigation.
- Use the shared container primitive before creating a new variant.

## Review accessibility

Automation catches many regressions but cannot judge wording, reading order,
alternative-text quality, or every visual state. After changing content,
navigation, themes, components, or interaction:

1. run `npm run test:a11y`;
2. complete `docs/accessibility-checklist.md` with the actual date, browsers,
   screen sizes, input methods, and result;
3. test keyboard-only use at desktop and mobile widths;
4. inspect reduced-motion and print behavior; and
5. record unresolved failures as issues rather than checking an unverified item.

See the [accessibility review checklist](../accessibility-checklist.md) and
[performance budget](../performance-budget.md) for the enforced baseline.
