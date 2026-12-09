import { expect, test, type APIRequestContext } from '@playwright/test';

import { themeColor } from '../src/themes/site-theme';
import { readContentEntry, readContentFolder } from './support/content';
import { configuredSite, resolvePreviewPath } from './support/site';

const business = readContentEntry<{ name: string; phone: string }>('src/content/business.md');
const areasContent = readContentFolder<{ name: string; state: string; order: number }>('src/content/areas');

const homeTitle = 'Ace Home Exterior Maintenance | Lawn Care in Roswell, GA';
const homeDescription =
  'Weekly and biweekly lawn mowing, turf care and exterior cleaning for homes and businesses in Roswell, ' +
  'Alpharetta, Milton and nearby.';

/** Reads the pixel size from a PNG's header chunk. */
const fetchPngSize = async (request: APIRequestContext, url: string) => {
  const response = await request.get(url);
  expect(response.ok(), url).toBe(true);
  expect(response.headers()['content-type'], url).toContain('image/png');
  const bytes = await response.body();
  expect(bytes.subarray(1, 4).toString('latin1'), url).toBe('PNG');
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
};

/** Maps an absolute public URL onto the local preview server. */
const toPreviewPath = (absoluteUrl: string) => new URL(absoluteUrl).pathname;

test('the home page has the local SEO title, description and canonical URL', async ({ page }) => {
  await page.goto(resolvePreviewPath('/'));

  await expect(page).toHaveTitle(homeTitle);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', homeDescription);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', configuredSite.href);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', homeTitle);
  await expect(page.locator('meta[name="twitter:description"]')).toHaveAttribute('content', homeDescription);
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
});

test('the 404 page asks search engines not to index it', async ({ page }) => {
  await page.goto(resolvePreviewPath('/does-not-exist/'));

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
});

test('sharing the home page shows a 1200x630 social image made from the logo', async ({ page, request }) => {
  await page.goto(resolvePreviewPath('/'));

  const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
  const twitterImage = await page.locator('meta[name="twitter:image"]').getAttribute('content');
  expect(ogImage).toMatch(/^https?:\/\/.+\.png$/u);
  expect(new URL(ogImage ?? '').origin).toBe(configuredSite.origin);
  expect(twitterImage).toBe(ogImage);

  await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute('content', '1200');
  await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute('content', '630');
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute('content', /Ace Home Exterior/u);
  await expect(page.locator('meta[name="twitter:image:alt"]')).toHaveAttribute('content', /Ace Home Exterior/u);

  expect(await fetchPngSize(request, toPreviewPath(ogImage ?? ''))).toEqual({ width: 1200, height: 630 });
});

test('the favicon and apple touch icon are PNGs made from the logo', async ({ page, request }) => {
  await page.goto(resolvePreviewPath('/'));

  const favicon = page.locator('link[rel="icon"]');
  await expect(favicon).toHaveAttribute('type', 'image/png');
  await expect(favicon).toHaveAttribute('sizes', '32x32');
  const faviconUrl = await favicon.evaluate((element) => (element as HTMLLinkElement).href);
  expect(await fetchPngSize(request, new URL(faviconUrl).pathname)).toEqual({ width: 32, height: 32 });

  const touchIconUrl = await page
    .locator('link[rel="apple-touch-icon"]')
    .evaluate((element) => (element as HTMLLinkElement).href);
  expect(await fetchPngSize(request, new URL(touchIconUrl).pathname)).toEqual({ width: 180, height: 180 });
});

test('the web manifest uses the site name, theme color and logo icons', async ({ page, request }) => {
  await page.goto(resolvePreviewPath('/'));
  const manifestUrl = await page
    .locator('link[rel="manifest"]')
    .evaluate((element) => (element as HTMLLinkElement).href);

  const manifest = await (await request.get(new URL(manifestUrl).pathname)).json();
  expect(manifest.name).toBe(business.name);
  expect(manifest.theme_color).toBe(themeColor);
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', manifest.theme_color);

  const icons: { src: string; sizes: string; type: string }[] = manifest.icons;
  expect(icons.map((icon) => icon.sizes).toSorted()).toEqual(['192x192', '512x512']);
  for (const icon of icons) {
    expect(icon.type).toBe('image/png');
    const [width, height] = icon.sizes.split('x').map(Number);
    expect(await fetchPngSize(request, new URL(icon.src, manifestUrl).pathname)).toEqual({ width, height });
  }
});

test('the home page describes the business as a LandscapingBusiness in structured data', async ({ page }) => {
  await page.goto(resolvePreviewPath('/'));

  const scripts = page.locator('script[type="application/ld+json"]');
  await expect(scripts).toHaveCount(1);
  const structuredData = JSON.parse((await scripts.textContent()) ?? '');

  expect(structuredData['@context']).toBe('https://schema.org');
  expect(structuredData['@type']).toBe('LandscapingBusiness');
  expect(structuredData.name).toBe(business.name);
  expect(structuredData.url).toBe(configuredSite.href);
  expect(structuredData.telephone.replace(/\D/gu, '')).toBe(`1${business.phone.replace(/\D/gu, '')}`);
  expect(structuredData.address).toMatchObject({
    '@type': 'PostalAddress',
    addressLocality: 'Roswell',
    addressRegion: 'GA',
    addressCountry: 'US',
  });
  expect(structuredData.image).toMatch(/^https?:\/\/.+\.png$/u);

  const areaNames = areasContent.toSorted((a, b) => a.order - b.order).map((area) => `${area.name}, ${area.state}`);
  expect(structuredData.areaServed).toEqual(areaNames.map((name) => ({ '@type': 'City', name })));
});

test('only the home page carries the business structured data', async ({ page }) => {
  await page.goto(resolvePreviewPath('/does-not-exist/'));

  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
});
