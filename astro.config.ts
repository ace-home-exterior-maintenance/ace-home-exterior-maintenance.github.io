import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

import { sveltiaFormatter } from './scripts/sveltia-formatter';
import { deployment } from './src/config/deployment';
import { security } from './src/config/security';
import { site } from './src/config/site';
import securityTxt from './src/integrations/security-txt';
import sveltiaCms from './src/integrations/sveltia';
import { normalizePublicSite } from './src/lib/public-site';

const publicSite = normalizePublicSite(process.env.PUBLIC_SITE_URL ?? site.url);

export default defineConfig({
  base: publicSite.pathname,
  integrations: [
    // A deployment that isn't indexable publishes no sitemap.
    // The content manager is noindex and for editors only.
    ...(deployment.indexable ? [sitemap({ filter: (page) => !new URL(page).pathname.endsWith('/admin/') })] : []),
    ...(deployment.cms ? [sveltiaCms(), sveltiaFormatter()] : []),
    ...(security === undefined ? [] : [securityTxt(security)]),
  ],
  output: 'static',
  site: publicSite.href,
  trailingSlash: 'always',
  vite: {
    plugins: [tailwindcss()],
  },
});
