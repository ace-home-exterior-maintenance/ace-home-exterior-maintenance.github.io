import type { APIRoute } from 'astro';

import { deployment } from '../config/deployment';
import { resolveSiteHref } from '../lib/paths';

export const GET: APIRoute = ({ site }) => {
  if (!site) throw new Error('Robots metadata requires Astro site configuration.');
  const body = deployment.indexable
    ? `User-agent: *\nAllow: /\nSitemap: ${new URL(resolveSiteHref('/sitemap-index.xml'), site)}\n`
    : 'User-agent: *\nDisallow: /\n';
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
