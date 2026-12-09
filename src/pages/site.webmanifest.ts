import type { APIRoute } from 'astro';

import { brandImages } from '../assets/brand-images';
import { getBusiness } from '../content/entries';
import { resolveSiteHref } from '../lib/paths';
import { themeColor } from '../themes/site-theme';

export const GET: APIRoute = async () => {
  const business = await getBusiness();
  return new Response(
    JSON.stringify({
      name: business.name,
      short_name: business.name,
      description: business.description,
      start_url: resolveSiteHref('/'),
      display: 'standalone',
      background_color: themeColor,
      theme_color: themeColor,
      icons: [brandImages.manifestIcon192, brandImages.manifestIcon512].map((icon) => ({
        src: resolveSiteHref(icon.path),
        sizes: `${icon.width}x${icon.height}`,
        type: 'image/png',
      })),
    }),
    { headers: { 'Content-Type': 'application/manifest+json' } },
  );
};
