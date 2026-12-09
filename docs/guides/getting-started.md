# Getting started and site configuration

This guide takes a newly generated Forge project from installation to a branded
local site. Run every command from the project root.

## Install and start the site

Use a supported Node.js and npm version from the `engines` field in
`package.json`, then create the consumer-owned lock with the first installation:

```sh
npm install
npm run dev
```

Astro prints the local address, normally `http://localhost:4321`. Stop the
server with `Control+C`.

Commit the resulting lock; use `npm ci` when reproducing that committed project.
Use `npm install <package>` only when deliberately changing dependencies and
commit both `package.json` and `package-lock.json` afterward.

## Change the site identity

Edit `src/config/site.ts`. The exported `site` object is the single source for
editorial metadata and navigation. Astro owns deployment settings.

```ts
export const site = defineSiteConfig({
  name: 'Example Studio',
  title: 'Example Studio | Product design notes',
  description: 'Notes about thoughtful product design.',
  author: 'Example Team',
  repository: 'example/example-site',
  language: 'en',
  navigation: [{ label: 'Home', href: '/' }],
  socialLinks: [{ label: 'GitHub', href: 'https://github.com/example' }],
});
```

Set the canonical default in `astro.config.ts`, keeping its existing validation and integrations.
`PUBLIC_SITE_URL` overrides that default for environment-specific builds; application code
reads Astro’s resolved settings. Use the complete public URL. A GitHub Pages project site includes
its repository path, for example `https://example.github.io/example-site`.
Root-hosted and custom-domain sites use only their origin.

Keep `repository` in `owner/repository` form. An empty value is valid while a
repository does not exist.

## Replace identity assets

- Replace `src/assets/ace-logo.png` with the logo. The build generates the favicon,
  Apple touch icon, web manifest icons and the 1200x630 social card from it; sizes are
  defined in `src/assets/brand-images.ts`.
- Edit the homepage copy in `src/pages/index.astro` to describe the project.

Files under `public/` are copied to the production build without processing.
Reference them with site-relative paths and use the path helpers already used
by the template for logical routes when a component must support a project prefix.
Do not pass mounted request paths or imported asset URLs through logical prefixing.

## Add a page

Create an Astro file under `src/pages/` and compose the shared layout:

```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
---

<BaseLayout title="Contact" description="How to contact Example Studio.">
  <h1>Contact</h1>
  <p>Send us a message.</p>
</BaseLayout>
```

Add the route to `site.navigation` if it belongs in primary navigation. Do not
add another `main` element: `BaseLayout` already supplies the document shell,
skip link, landmarks, metadata, header, and footer.

## Verify the first customization

```sh
npm run quality:core
npm run dev
```

Inspect the homepage and the changed page in the browser. Run the complete
`npm run quality` gate before opening a pull request.

Continue with [themes and accessibility](themes-and-accessibility.md).
