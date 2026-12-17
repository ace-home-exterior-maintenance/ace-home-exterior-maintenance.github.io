# Theme, fonts and accessibility

The site ships one light daisyUI theme, `ace`, two bundled font families,
semantic layout components, keyboard navigation, reduced-motion behavior and
automated accessibility checks. Changes must keep those guarantees.

## The theme

`src/themes/site-theme.ts` defines the only theme (`siteThemes`) and the
browser `theme-color`. `src/themes/ace.daisyui.ts` registers it with daisyUI,
and `src/components/theme/ThemeHead.astro` emits the `theme-color` meta tag.
There is no dark theme, no theme switcher and no `prefers-color-scheme: dark`
styling.

Use these classes in components, never hex values:

| Token                         | Hex                   | Use                                                        |
| ----------------------------- | --------------------- | ---------------------------------------------------------- |
| `base-100`                    | `#FBF8EF`             | Page background (cream).                                   |
| `base-200`                    | `#EEF2EA`             | Alternate section and card surface (sage).                 |
| `base-300`                    | `#DDE4D6`             | Borders (`border-base-300`).                               |
| `base-content`                | `#1B1F1C`             | Body text.                                                 |
| `primary` / `primary-content` | `#2A5A36` / `#FFFFFF` | Green bands (hero, featured plan, areas), primary buttons. |
| `accent` / `accent-content`   | `#C9A24A` / `#1B1F1C` | Gold buttons (`btn-accent`) and badges.                    |
| `neutral` / `neutral-content` | `#173A23` / `#EFE9D8` | Darkest green: footer and the trust strip.                 |
| `text-muted`                  | `#4A5A4F`             | Secondary text on cream or sage.                           |
| `text-gold`                   | `#84661E`             | Eyebrow labels and round dates on cream or sage.           |
| `text-highlight`              | `#F3D98A`             | Gold accents on green.                                     |

`text-muted`, `text-gold` and `text-highlight` are brand colors declared in
`src/styles/global.css` from values in `site-theme.ts`.

Contrast rules:

- Use `text-muted` and `text-gold` only on cream or sage, never on green.
- On green use `text-primary-content`, `text-neutral-content` or
  `text-highlight`. Don't use `accent` gold as text on `primary` green.
- The global focus outline uses the primary green. On a green surface add the
  `focus-ring-highlight` class to the section so outlines switch to the
  highlight color. daisyUI buttons draw their own outline.

Radii are `--radius-box` 1rem (cards use `rounded-box`) and 0.625rem for
fields and selectors. Buttons are flat (`--depth` 0).

## Change colors

Change colors only in `src/themes/site-theme.ts`. Keep
`src/themes/site-theme.test.ts` passing: it requires exactly one default light
theme whose base color is the `theme-color`. Every text and background pair
must pass WCAG AA; adjust a brand color rather than ship a failing pair. The
gold text color was darkened from the mock-up's `#8A6A1F` to `#84661E` for
this reason.

After changing a color, inspect text, links, controls and focus outlines on
every surface, then run:

```sh
npm run lint:css
npm run build
npm run test:e2e
npm run lighthouse:ci
```

## Fonts

Gelasio 700 (headings) and Barlow 400, 600 and 700 (body) are installed through
Fontsource and imported by `src/styles/global.css`, Latin subset only. No
remote font service is used. `font-sans` (Barlow) is the default, `font-serif`
is Gelasio, and `h1` to `h3` use Gelasio automatically.

Fonts are about 89 KB of the page's roughly 216 KB transfer, against a
225,000-byte budget; the lawn mowing photo is most of the rest. Import only weights the site uses, and run
`npm run build` and `npm run lighthouse:ci` after changing fonts.

## daisyUI components

daisyUI is configured in `src/styles/global.css` with `themes: false` and an
`exclude` list. daisyUI emits CSS for any component whose name appears as a
plain word in markup (for example `role="list"` or `loading="lazy"`), so unused
components are excluded: `alert`, `diff`, `filter`, `list`, `loading`,
`range`, `status`, `steps` and `toggle`. To adopt one, remove its name from the
list, wrap it in a `ui` component with an entry in the
[component catalogue](../components.md), and record the transfer size it adds
against the [performance budget](../performance-budget.md).

## Layout semantics

- Wrap pages in `src/layouts/BaseLayout.astro`.
- Keep one level-one heading per page. On the home page it belongs to the hero.
- Label each section with its heading (`aria-labelledby`).
- Do not add a second `main` landmark inside the layout.
- Use real links and buttons rather than clickable generic elements.
- Keep the skip link, visible focus states and named navigation.
- Build sections from the `ui` components, which carry these semantics: an
  accessible name a component needs is a required prop. Use `Container` for
  content width before creating a variant.
- Keep disclosures on native `<details>` (`Dropdown`, `Collapse`), so they work
  by keyboard and without JavaScript.

## Review accessibility

Automation catches many regressions but cannot judge wording, reading order,
alternative-text quality or every visual state. After changing content,
navigation, colors, components or interactions:

1. run `npm run build` and `npm run test:a11y`;
2. update `docs/accessibility-checklist.md` with the date, browsers, screen
   sizes, input methods and result;
3. test keyboard-only use at desktop and mobile widths, including the mobile
   menu, the turf care disclosure and the quote form errors;
4. check reduced-motion and print behavior; and
5. record unresolved failures as issues rather than checking an unverified item.

See the [accessibility review checklist](../accessibility-checklist.md) and
[performance budget](../performance-budget.md).
