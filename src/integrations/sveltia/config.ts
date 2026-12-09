import { createSveltiaCollection } from '@rm-industries/content-model/sveltia';
import type { CmsConfig } from '@sveltia/cms';

import { contentModels } from '../../config/content-models/registry.ts';
import { site } from '../../config/site.ts';
import { resolveSiteHref } from '../../lib/paths.ts';

/**
 * The Sveltia CMS configuration for `/admin/`. Collections come from the same content models as Astro's.
 * Every save opens a `cms/<collection>/<slug>` branch and pull request; publishing merges it.
 */
export const createSveltiaConfig = (appTitle: string) =>
  ({
    load_config_file: false,
    publish_mode: 'editorial_workflow',
    app_title: appTitle,
    // The manifest icon from src/assets/brand-images.ts, which can't be imported here: it needs sharp.
    logo: { src: resolveSiteHref('/icon-192.png') },
    backend: {
      name: 'github',
      repo: site.repository,
      branch: 'main',
      auth_methods: ['token'],
      commit_messages: {
        create: 'content({{collection}}): create {{slug}}',
        update: 'content({{collection}}): update {{slug}}',
        delete: 'content({{collection}}): delete {{slug}}',
        uploadMedia: 'content(assets): upload {{path}}',
        deleteMedia: 'content(assets): delete {{path}}',
      },
    },
    media_folder: 'public/assets',
    public_folder: resolveSiteHref('/assets'),
    output: { omit_empty_optional_fields: true },
    collections: contentModels.map((model) => createSveltiaCollection(model)),
  }) satisfies CmsConfig;
