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
  (`Name.test.ts`) and an entry here.
- Adopting a daisyUI component that is in the `exclude` list in
  `src/styles/global.css` means removing it from that list in the same change
  and recording the transfer size it adds in the pull request.

Corner radius, border width and depth come from the `ace` theme in
`src/themes/site-theme.ts`, so components need no radius or shadow classes.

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
| `size`    | `'sm' \| 'md' \| 'lg'`                                    | `'md'`      | `btn-sm`, `btn-md`, `btn-lg`                                        |
| `type`    | `'button' \| 'submit' \| 'reset'`                         | `'button'`  |                                                                     |
| `class`   | `string`                                                  |             | Extra classes, such as `font-bold` or `w-full`                      |

Any other `<button>` attribute passes through. The slot is the accessible
name; give an icon-only button an `aria-label`.

```astro
<Button type="submit" size="lg">Request my proposal</Button>
<Button variant="ghost" size="sm" aria-label="Menu"><svg aria-hidden="true">…</svg></Button>
```

## LinkButton

An `<a>` styled as a button. Same `variant`, `size` and `class` props as
`Button`, plus:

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
