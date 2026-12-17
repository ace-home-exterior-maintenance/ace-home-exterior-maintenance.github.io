# Component catalogue

`src/components/ui/` is a small library of generic components that wrap
daisyUI. Page sections in `src/components/sections/` compose them and pass in
content. Use these components before writing new markup or CSS.

Rules for every `ui` component:

- It takes props and slots only. It never imports content collections,
  `src/config/` or anything outside `src/components/ui/`
  (`ui-imports.test.ts` fails the build's unit tests if it does) and carries no
  Ace-specific copy.
- Variants and sizes are closed, typed unions mapped to daisyUI modifier
  classes. Add a variant to the union and its map; never pass raw daisyUI
  classes for something a variant covers.
- An accessible name the component needs is a required prop.
- Each component has an Astro container test next to it
  (`Name.test.ts`) and an entry here: a `## Name` heading, a props table and
  an `astro` example. `catalogue.test.ts` fails the unit tests when a
  component has no entry or an entry names no component.
- Adopting a daisyUI component that is in the `exclude` list in
  `src/styles/global.css` means removing it from that list in the same change
  and recording the transfer size it adds in the pull request.

Corner radius, border width and depth come from the `ace` theme in
`src/themes/site-theme.ts`, so components need no radius or shadow classes.

Surface colors come from one map, `surfaces` in `src/components/ui/surfaces.ts`:
for each surface (`base`, `sage`, `primary`, `neutral`) its `fill` (background,
text color and, on green, `focus-ring-highlight`), `muted` text (`text-muted`
on cream and sage, `text-neutral-content` on green) and `accent` labels
(`text-gold` or `text-highlight`). Components and sections take their surface
classes from it instead of repeating the strings.

## Container

Centres content with the page's side padding and a maximum width.

| Prop    | Type                   | Default | Notes                                 |
| ------- | ---------------------- | ------- | ------------------------------------- |
| `size`  | `'sm' \| 'md' \| 'lg'` | `'lg'`  | `max-w-2xl`, `max-w-4xl`, `max-w-5xl` |
| `class` | `string`               |         | Layout classes for the wrapper        |

Slot: default.

```astro
<Container size="md" class="space-y-8">…</Container>
```

## Button

A `<button>` with daisyUI `btn` classes.

| Prop      | Type                                                      | Default     | Maps to                                                             |
| --------- | --------------------------------------------------------- | ----------- | ------------------------------------------------------------------- |
| `variant` | `'primary' \| 'accent' \| 'neutral' \| 'ghost' \| 'link'` | `'primary'` | `btn-primary`, `btn-accent`, `btn-neutral`, `btn-ghost`, `btn-link` |
| `size`    | `'sm' \| 'md' \| 'lg' \| 'sm-to-md'`                      | `'md'`      | `btn-sm`, `btn-md`, `btn-lg`; `sm-to-md` is `btn-sm sm:btn-md`      |
| `shape`   | `'default' \| 'square'`                                   | `'default'` | `square` adds `btn-square`, for an icon-only button                 |
| `type`    | `'button' \| 'submit' \| 'reset'`                         | `'button'`  |                                                                     |
| `class`   | `string`                                                  |             | Extra classes, such as `font-bold` or `w-full`                      |

Any other `<button>` attribute passes through. The slot is the accessible
name; give an icon-only button an `aria-label`.

```astro
<Button type="submit" size="lg">Request my proposal</Button>
<Button variant="ghost" size="sm-to-md" shape="square" aria-label="Menu"><svg aria-hidden="true">…</svg></Button>
```

## LinkButton

An `<a>` styled as a button. Same `variant`, `size`, `shape` and `class` props
as `Button`, plus:

| Prop   | Type     | Notes                                                               |
| ------ | -------- | ------------------------------------------------------------------- |
| `href` | `string` | Required. Resolve site paths with `resolveSiteHref` before passing. |

Any other `<a>` attribute passes through.

```astro
<LinkButton href={resolveSiteHref('/#quote')} variant="accent" size="lg" class="font-bold">
  Request a proposal
</LinkButton>
```

## Section

A landing-page `<section>` named by its heading: the heading gets the id
`{id}-title` and the section points at it with `aria-labelledby`. It wraps its
content in a `Container`.

| Prop             | Type                            | Default                 | Notes                                                                    |
| ---------------- | ------------------------------- | ----------------------- | ------------------------------------------------------------------------ |
| `id`             | `string`                        |                         | Required. The anchor (`services`, `plans`, …); keep existing ids stable. |
| `heading`        | `string`                        |                         | Required. The `<h2>` text and the section's accessible name.             |
| `eyebrow`        | `string`                        |                         | Small label above the heading                                            |
| `intro`          | `string`                        |                         | Paragraph under the heading                                              |
| `surface`        | `'base' \| 'sage' \| 'primary'` | `'base'`                | Cream, `bg-base-200`, or green with `focus-ring-highlight`               |
| `spacing`        | `'md' \| 'lg'`                  | `'lg'`                  | `py-16` or `py-16 sm:py-24`                                              |
| `headingSize`    | `'md' \| 'lg'`                  | `'lg'`                  | `text-4xl`, or `text-4xl sm:text-5xl`                                    |
| `headingLevel`   | `1 \| 2`                        | `2`                     | `1` when the section holds the page's only `<h1>` (the 404 page)         |
| `containerSize`  | `'sm' \| 'md' \| 'lg'`          | `'lg'`                  | Passed to `Container`                                                    |
| `class`          | `string`                        |                         | Extra classes on the `<section>`                                         |
| `containerClass` | `string`                        | `'space-y-8'`           | Layout of the container (for example a two-column grid)                  |
| `headerClass`    | `string`                        | `'max-w-2xl space-y-3'` | Layout of the eyebrow, heading and intro block                           |

The eyebrow is `text-gold` and the intro `text-muted` on cream and sage; on
green they switch to `text-highlight` and `text-neutral-content`.

Slots: default (the section body), `header` (extra content after the intro,
inside the header block).

```astro
<Section id="plans" eyebrow="Mowing plans" heading="Two plans. One flat monthly bill." surface="sage" containerClass="space-y-10">
  …cards…
</Section>
```

## HeroBanner

A daisyUI `hero` band for the top of a page, named by its heading. It wraps
its content in a `Container`-width `hero-content` row: the optional media
first, then the heading, lead text and actions.

| Prop           | Type                  | Default     | Notes                                                                                                |
| -------------- | --------------------- | ----------- | ---------------------------------------------------------------------------------------------------- |
| `id`           | `string`              |             | Required. The anchor (`top` on the home page); keep it stable.                                       |
| `titleId`      | `string`              |             | Required. Id of the heading; the section's `aria-labelledby`.                                        |
| `heading`      | `string`              |             | Required. The heading text and the section's accessible name.                                        |
| `lead`         | `string`              |             | Paragraph under the heading                                                                          |
| `headingLevel` | `1 \| 2`              | `1`         | Keep one `h1` per page                                                                               |
| `surface`      | `'primary' \| 'base'` | `'primary'` | Green with `focus-ring-highlight` and `text-neutral-content` lead, or cream with a `text-muted` lead |
| `class`        | `string`              |             | Extra classes on the `<section>`                                                                     |
| `contentClass` | `string`              |             | Extra classes on the content row; the home page uses `scroll-fade-out` (see `global.css`)            |

Slots: `media` (an image beside the text; hide it on small screens with
classes), `actions` (call-to-action links in a wrapping row; left out when
empty).

```astro
<HeroBanner id="top" titleId="hero-title" heading="First impressions start at the curb." lead="Lawn mowing in Roswell.">
  <Image slot="media" src={logo} alt="" class="hidden w-60 md:block" />
  <LinkButton slot="actions" href={resolveSiteHref('/#quote')} variant="accent" size="lg">Request a proposal</LinkButton>
</HeroBanner>
```

## Card

A daisyUI `card` with `card-body`, named by its title heading.

| Prop           | Type                            | Default     | Notes                                                            |
| -------------- | ------------------------------- | ----------- | ---------------------------------------------------------------- |
| `titleId`      | `string`                        |             | Required. Id of the title heading; the card's `aria-labelledby`. |
| `as`           | `'article' \| 'li' \| 'div'`    | `'article'` | The card element                                                 |
| `headingLevel` | `2 \| 3 \| 4`                   | `3`         |                                                                  |
| `surface`      | `'base' \| 'sage' \| 'primary'` | `'base'`    | Cream or sage with a `border-base-300` border, or green          |
| `class`        | `string`                        |             | Extra classes on the card                                        |
| `bodyClass`    | `string`                        |             | Extra classes on `card-body` (padding, gap)                      |
| `titleClass`   | `string`                        |             | Extra classes on the `card-title` heading                        |

Slots: `title` (heading text), `badge` (shown beside the title), default (the
body), `actions` (a `card-actions` row pushed to the bottom; left out when
empty), `lead` (above the title inside the body, such as an icon or eyebrow),
`media` (before `card-body`, such as an image or icon panel).

`card-body` sets a smaller font size (0.875rem); add `text-base` to
`bodyClass` to keep body text at the page size.

```astro
<Card titleId="plan-weekly-title" surface="primary" bodyClass="gap-4 p-8" titleClass="text-3xl font-bold sm:text-4xl">
  <Fragment slot="title">Weekly</Fragment>
  <Badge slot="badge" class="font-bold">Most popular</Badge>
  <p>About 40 visits a year. Priced by property.</p>
  <LinkButton slot="actions" href="/?service=weekly-mowing#quote" variant="accent" size="lg">
    Request a weekly proposal
  </LinkButton>
</Card>
```

## Badge

A daisyUI `badge` on a `<span>`.

| Prop      | Type                                              | Default    | Maps to                                                           |
| --------- | ------------------------------------------------- | ---------- | ----------------------------------------------------------------- |
| `variant` | `'accent' \| 'primary' \| 'neutral' \| 'outline'` | `'accent'` | `badge-accent`, `badge-primary`, `badge-neutral`, `badge-outline` |
| `size`    | `'sm' \| 'md' \| 'lg'`                            | `'md'`     | `badge-sm`, `badge-md`, `badge-lg`                                |
| `class`   | `string`                                          |            | Extra classes                                                     |

Slot: default (the label).

```astro
<Badge class="font-bold">Most popular</Badge>
```

## StepMarker

A numbered green circle for a step in an ordered list, such as the "How it
works" steps or the turf care rounds. It is `aria-hidden`: put it inside an
`<ol>` item, which already announces the position.

| Prop     | Type           | Default | Notes                         |
| -------- | -------------- | ------- | ----------------------------- |
| `number` | `number`       |         | Required. The step's position |
| `size`   | `'sm' \| 'md'` | `'md'`  | `size-7 text-sm` or `size-10` |

```astro
<li class="flex items-start gap-4">
  <StepMarker number={1} />
  <p>We walk the property.</p>
</li>
```

## Navbar

A daisyUI `navbar` with `navbar-start`, `navbar-center` and `navbar-end`
regions. A region is rendered only when its slot has content. Put it inside a
`<header>` (the banner landmark) and a `Container`.

| Prop         | Type     | Notes                                                       |
| ------------ | -------- | ----------------------------------------------------------- |
| `class`      | `string` | Classes for the bar (padding, gap)                          |
| `startClass` | `string` | Classes for `navbar-start`, which is half the width default |
| `endClass`   | `string` | Classes for `navbar-end`, which is half the width default   |

Slots: `start`, `center`, `end`.

```astro
<Navbar class="gap-3 px-0 py-3" startClass="w-auto shrink-0" endClass="w-auto flex-1 gap-3">
  <a slot="start" href="/">…logo…</a>
  <Fragment slot="end">…links, call button, dropdown…</Fragment>
</Navbar>
```

## Menu

A named `<nav>` landmark holding a daisyUI `menu` list of links
(`role="list"` keeps list semantics in Safari).

| Prop        | Type                         | Default      | Notes                                                                          |
| ----------- | ---------------------------- | ------------ | ------------------------------------------------------------------------------ |
| `label`     | `string`                     |              | Required. The landmark's accessible name                                       |
| `items`     | `{ label, href }[]`          |              | Required. Resolve site paths with `resolveSiteHref` first                      |
| `direction` | `'vertical' \| 'horizontal'` | `'vertical'` | `menu-vertical`, `menu-horizontal`                                             |
| `size`      | `'sm' \| 'md' \| 'lg'`       | `'md'`       | `menu-sm`, `menu-md`, `menu-lg`                                                |
| `surface`   | `'base' \| 'primary'`        | `'base'`     | `primary` keeps link text, hover and focus light on green (daisyUI darkens it) |
| `class`     | `string`                     |              | Classes for the `<nav>`                                                        |
| `listClass` | `string`                     |              | Classes for the `menu` list                                                    |

```astro
<Menu label="Primary navigation" items={links} direction="horizontal" surface="primary" class="hidden md:block" />
```

## Dropdown

A daisyUI `dropdown` on native `<details>`/`<summary>`, so it opens and closes
by pointer and keyboard (Enter or Space) without JavaScript, and browsers
announce its expanded state. A small inline script, rendered with each
dropdown, adds closing on Escape (focus returns to the toggle), on a click
outside and after choosing a link. It is not a script file, so the 0-byte
script budget holds.

| Prop           | Type                                                      | Default     | Notes                                              |
| -------------- | --------------------------------------------------------- | ----------- | -------------------------------------------------- |
| `label`        | `string`                                                  |             | Required. The toggle's accessible name             |
| `hideLabel`    | `boolean`                                                 | `false`     | Keep the label for screen readers only (icon slot) |
| `align`        | `'start' \| 'end'`                                        | `'end'`     | `dropdown-start`, `dropdown-end`                   |
| `variant`      | `'primary' \| 'accent' \| 'neutral' \| 'ghost' \| 'link'` | `'ghost'`   | Toggle button color, as for `Button`               |
| `size`         | `'sm' \| 'md' \| 'lg' \| 'sm-to-md'`                      | `'md'`      | Toggle button size, as for `Button`                |
| `shape`        | `'default' \| 'square'`                                   | `'default'` | `square` for an icon-only toggle, as for `Button`  |
| `class`        | `string`                                                  |             | Classes for `<details>`, such as `md:hidden`       |
| `toggleClass`  | `string`                                                  |             | Extra classes for the `<summary>` button           |
| `contentClass` | `string`                                                  |             | Classes for the `dropdown-content` panel           |

Slots: `icon` (inside the toggle, before the label), default (the panel).

Playwright has no role for `<summary>`: find the toggle with
`locator('summary', { hasText: 'Menu' })` and check the `<details>` element's
`open` property.

```astro
<Dropdown label="Menu" hideLabel size="sm-to-md" shape="square" contentClass="z-10 mt-3 w-56 rounded-box bg-primary p-2">
  <svg slot="icon" aria-hidden="true">…</svg>
  <Menu label="Mobile navigation" items={links} surface="primary" />
</Dropdown>
```

## Footer

The page's `<footer>` (the contentinfo landmark) on a dark band, with a
`Container` that is a daisyUI `footer` grid. daisyUI makes each direct child a
grid and sets `0.875rem` text; add `text-base` to keep body-size text.

| Prop            | Type                     | Default     | Notes                                                          |
| --------------- | ------------------------ | ----------- | -------------------------------------------------------------- |
| `surface`       | `'neutral' \| 'primary'` | `'neutral'` | `bg-neutral` or `bg-primary`, both with `focus-ring-highlight` |
| `containerSize` | `'sm' \| 'md' \| 'lg'`   | `'lg'`      | Passed to `Container`                                          |
| `class`         | `string`                 |             | Layout of the grid (columns, gap, padding)                     |

Slots: default (the columns), `bottom` (a full-width `text-sm` row, such as
the copyright line; left out when empty).

```astro
<Footer class="gap-8 py-10 text-base md:grid-cols-[1fr_auto]">
  <div>…brand…</div>
  <div>…contact…</div>
  <Fragment slot="bottom">© 2026 Ace Home Exterior Maintenance</Fragment>
</Footer>
```

## FormField

One form control with a visible label, a hint and an optional error message,
on a daisyUI `fieldset` wrapper (a `<div>`, so a single control isn't an
unnamed group). The label is a real `<label for>`, styled with daisyUI
`label`. The control is described by `{id}-hint`, then `{id}-error` when it
has an error message. A `checkboxes` control is instead a real `<fieldset>`
named by its `<legend>` and described by its hint, with one daisyUI `checkbox`
per option, all sharing `name`; it takes no error message.

| Prop           | Type                                    | Default   | Notes                                                                 |
| -------------- | --------------------------------------- | --------- | --------------------------------------------------------------------- |
| `id`           | `string`                                |           | Required. The control's id; hint and error ids derive from it.        |
| `name`         | `string`                                |           | Required. The control's `name`                                        |
| `label`        | `string`                                |           | Required. The visible label and accessible name                       |
| `hint`         | `string`                                |           | Required. Help under the control, linked by `aria-describedby`        |
| `control`      | `'input' \| 'checkboxes' \| 'textarea'` | `'input'` | `input`, a `checkboxes` group or a three-row `textarea`               |
| `type`         | `'text' \| 'email' \| 'tel'`            | `'text'`  | Inputs only                                                           |
| `options`      | `{ value: string; label: string }[]`    | `[]`      | Checkboxes only, one box per option                                   |
| `errorMessage` | `string`                                |           | Kept in `data-error`; adds an empty `{id}-error` element for a script |
| `class`        | `string`                                |           | Layout classes for the wrapper, such as `sm:col-span-2`               |

Other input attributes (`required`, `pattern`, `autocomplete`, …) pass through
to an input. The component shows no error by itself: a submit script checks
each `[data-error]` control, sets `aria-invalid` and writes the message into
`{id}-error`, as the quote form does.

```astro
<FormField
  id="quote-phone"
  name="phone"
  type="tel"
  label="Phone"
  hint="We’ll call or text to set up a time."
  errorMessage="Enter a phone number we can call."
  required
/>
```

## Collapse

A daisyUI `collapse` on a native `<details>`: the `<summary>` is the title. It
opens and closes by pointer, Enter and Space, and announces expanded or
collapsed, with no script. The summary keeps the site-wide focus ring, so
daisyUI's outline around the whole collapse is turned off.

| Prop           | Type                          | Default   | Notes                                                    |
| -------------- | ----------------------------- | --------- | -------------------------------------------------------- |
| `icon`         | `'arrow' \| 'plus' \| 'none'` | `'arrow'` | `collapse-arrow`, `collapse-plus`, or no marker          |
| `open`         | `boolean`                     | `false`   | Start open                                               |
| `name`         | `string`                      |           | Collapses with the same name form an exclusive accordion |
| `id`           | `string`                      |           |                                                          |
| `class`        | `string`                      |           | Extra classes on the `<details>`                         |
| `titleClass`   | `string`                      |           | Extra classes on the `collapse-title` summary            |
| `contentClass` | `string`                      |           | Extra classes on `collapse-content`                      |

Slots: `title` (the summary text), `title-open` (optional text shown instead
while open; CSS swaps the two, and screen readers hear only the visible one),
default (the content).

Playwright has no role for `<summary>`: find it with
`locator('summary', { hasText })` and check the state with
`expect(details).toHaveAttribute('open', '')`.

```astro
<Collapse icon="none" titleClass="font-bold">
  <Fragment slot="title">See the 9 rounds</Fragment>
  <Fragment slot="title-open">Hide the 9 rounds</Fragment>
  <ol>…</ol>
</Collapse>
```
