# Accessibility review checklist

This checklist records the manual accessibility review. The baseline below is
from the unmodified Forge template, before the Ace landing page was built.
Repeat the review after changing content, navigation, colors, components, or
interactive behavior, and replace the record below with the date, environment,
results, and linked issues.

## Baseline review

- **Date:** 2026-08-30
- **Environment:** Chromium via Playwright 1.62.1 against the production preview
- **Viewport coverage:** desktop and 320 × 640 mobile
- **Input:** keyboard and pointer
- **Result:** passed without a release-blocking accessibility issue

## Manual checks

- [x] Keyboard order starts with the skip link and then follows the visible
      page order without trapping focus.
- [ ] Every interactive element displays a visible focus indicator on every
      surface of the `ace` theme.
- [x] Activating **Skip to content** moves focus to the single main landmark.
- [ ] Text, controls, focus indicators, and linked text remain distinguishable
      in the `ace` theme.
- [x] Reduced-motion preference removes smooth scrolling and shortens CSS
      animations and transitions.
- [x] Representative pages contain one descriptive level-one heading and do
      not skip heading levels.
- [x] Public pages expose a banner, named primary navigation, one main landmark,
      and a content information landmark.
- [x] Desktop and mobile navigation remain operable using only the keyboard.
- [x] The custom 404 page identifies the error and provides a clear route home.

## Automated companion checks

Run `npm run test:a11y` after each manual review. The suite applies axe-core's
WCAG 2.0, 2.1, and 2.2 A/AA rules to every built public page in the single
light `ace` theme. It also asserts one main landmark, one level-one heading,
and no horizontal overflow at small widths. The section tests cover the mobile
menu and the turf care disclosure by keyboard, and the quote form's error
messages. Skip-link behavior and reduced motion are checked manually.
Serious or critical axe violations block the browser-test job.

Automated checks do not replace judgment about reading order, wording, focus
order, contrast in newly introduced states, or whether alternative text conveys
the intended meaning. Record any failure as a linked release-blocking issue
rather than checking off an unverified item.
