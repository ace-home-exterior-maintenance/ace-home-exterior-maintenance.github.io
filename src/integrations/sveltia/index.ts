import type { AstroIntegration } from 'astro';

/**
 * The `/admin` content manager page. `astro.config.ts` adds it only when the resolved deployment
 * has the CMS, so a build without it has no admin route at all.
 */
export default function sveltiaCms(): AstroIntegration {
  return {
    name: 'sveltia-cms',
    hooks: {
      'astro:config:setup': ({ injectRoute }) => {
        injectRoute({
          pattern: '/admin',
          entrypoint: new URL('./admin/index.astro', import.meta.url),
          prerender: true,
        });
      },
    },
  };
}
