import type { ContentModel } from '@rm-industries/content-model';
import { createSveltiaCollection } from '@rm-industries/content-model/sveltia';
import type { CmsConfig } from '@sveltia/cms';

import { contentModels } from '../../config/content-models/registry.ts';
import { site } from '../../config/site.ts';
import { resolveSiteHref } from '../../lib/paths.ts';

/**
 * Where the CMS saves a collection's uploaded images, as a path from its entry files. Astro only
 * resizes and converts images under `src/`, so these go to `src/assets/<collection>/` rather than
 * the site-wide `public/assets` folder, and the entry stores the same relative path. Every
 * folder collection lives under `src/`, and this runs in the browser, so it can't use `node:path`.
 */
const imageFolderFor = (model: ContentModel) =>
  'folder' in model
    ? [
        ...model.folder
          .split('/')
          .slice(1)
          .map(() => '..'),
        'assets',
        model.name,
      ].join('/')
    : undefined;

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
    collections: contentModels.map((model) => {
      const imageFolder = imageFolderFor(model);
      return createSveltiaCollection(model, {
        customizeField: (field, { source }) =>
          source.kind === 'asset' && imageFolder
            ? { ...field, media_folder: imageFolder, public_folder: imageFolder }
            : field,
      });
    }),
  }) satisfies CmsConfig;
