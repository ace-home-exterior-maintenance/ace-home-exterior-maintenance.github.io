# Working on this Forge site

Use Astro and TypeScript for routes and components. Compose public pages with
[BaseLayout.astro](src/layouts/BaseLayout.astro) and add client-side JavaScript
where an interaction needs it.
Use Tailwind CSS utilities, daisyUI components, and semantic colors such as
`bg-base-100`, `bg-primary` and `text-base-content`, plus the brand colors
`text-muted`, `text-gold` and `text-highlight`. The site has one light theme,
defined in [src/themes/site-theme.ts](src/themes/site-theme.ts); change colors
there and never hard-code hex colors in components. There is no dark mode.

## Reusable components

The starter components are examples you can reuse, adapt, or replace. To add
a reusable component, create a PascalCase `.astro` file under `src/components/`
and group it by responsibility. For example, put a `Callout.astro` in
`src/components/ui/`. Define typed props for inputs and use slots for content
the caller supplies. Import the component into the pages or layouts that use it.

## Where to edit

- Edit [src/config/site.ts](src/config/site.ts) for site identity, business
  contact details and navigation.
- Add or edit routes in `src/pages/`.

Let `npm run build` generate `dist/` from source.

## Checks by change

- Routes and UI: run `npm run typecheck`, `npm run build`, and
  `npm run validate:build`. Review changed pages with `npm run dev` and run
  `npm run test:a11y` for changes to layout or interactions.

See the [README](README.md) for setup and detailed workflows and
[package.json](package.json) for dependency versions and available scripts.
