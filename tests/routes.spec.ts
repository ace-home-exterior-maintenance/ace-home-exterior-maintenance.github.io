import { expect, test } from '@playwright/test';

import { publicRoutes } from './pages';
import { configuredSite, resolvePreviewPath, resolvePreviewUrl } from './support/site';

test('serves every baseline page with configured canonical and social metadata', async ({ page, request }) => {
  const manifest = await request.get(resolvePreviewPath('/site.webmanifest'));
  expect(manifest.ok()).toBe(true);
  const { name } = await manifest.json();
  expect(name).toMatch(/\S/u);

  for (const route of publicRoutes.filter((path) => path !== '/does-not-exist/')) {
    await page.goto(resolvePreviewPath(route));

    const canonicalUrl = new URL(resolvePreviewPath(route), configuredSite).href;

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonicalUrl);
    await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute('content', name);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', canonicalUrl);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
  }
});

test('no longer serves the removed starter CMS, blog, about page or feed', async ({ request }) => {
  for (const route of ['/admin/', '/articles/', '/about/', '/rss.xml']) {
    const response = await request.get(resolvePreviewPath(route));
    expect(response.status(), route).toBe(404);
  }
});

test('resolves every internal page link', async ({ page, request }) => {
  await page.goto(resolvePreviewPath('/'));

  const pending = [resolvePreviewPath('/')];
  const visited = new Set<string>();

  while (pending.length > 0) {
    const path = pending.shift();
    if (!path || visited.has(path)) continue;

    visited.add(path);
    await page.goto(path);

    const links = await page
      .locator('a[href]')
      .evaluateAll((elements) => elements.map((element) => (element as HTMLAnchorElement).href));

    for (const href of links) {
      const url = new URL(href);
      if (url.origin !== new URL(resolvePreviewUrl('/')).origin) continue;

      const linkedPath = url.pathname;
      const response = await request.get(linkedPath);
      expect(response.status(), `${path} links to ${linkedPath}`).toBeLessThan(400);

      if (!visited.has(linkedPath)) pending.push(linkedPath);
    }
  }
});

test('serves crawler, manifest, and not-found metadata', async ({ request }) => {
  const robots = await request.get(resolvePreviewPath('/robots.txt'));
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain(`Sitemap: ${new URL('sitemap-index.xml', configuredSite).href}`);

  const manifest = await request.get(resolvePreviewPath('/site.webmanifest'));
  expect(manifest.ok()).toBe(true);
  expect(manifest.headers()['content-type']).toMatch(/application\/manifest\+json/u);
  const identity = await manifest.json();
  expect(identity.name).toMatch(/\S/u);
  expect(identity).toMatchObject({ short_name: identity.name, start_url: resolvePreviewPath('/') });

  const missing = await request.get(resolvePreviewPath('/does-not-exist/'));
  expect(missing.status()).toBe(404);
});
