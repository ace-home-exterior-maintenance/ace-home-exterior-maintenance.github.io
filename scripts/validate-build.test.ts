import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterEach, describe, expect, test } from 'vitest';

import { resolveDeployment } from '../src/config/deployment';
import { validateBuild } from './validate-build';

const requiredPaths = [
  '404.html',
  'admin/formatter/index.js',
  'admin/formatter/policy.json',
  'admin/index.html',
  'apple-touch-icon.png',
  'favicon-32x32.png',
  'icon-192.png',
  'icon-512.png',
  'index.html',
  'robots.txt',
  'site.webmanifest',
  'sitemap-index.xml',
  'social-card.png',
] as const;

const fixtures: string[] = [];

const createFixture = async () => {
  const fixture = await mkdtemp(join(tmpdir(), 'forge-build-output-'));
  fixtures.push(fixture);
  for (const path of requiredPaths) {
    const output = join(fixture, path);
    await mkdir(dirname(output), { recursive: true });
    await writeFile(output, path.endsWith('.html') ? '<!doctype html><main>Forge</main>' : 'Forge\n');
  }
  return fixture;
};

afterEach(async () => {
  await Promise.all(fixtures.splice(0).map((fixture) => rm(fixture, { recursive: true, force: true })));
});

describe('generated build validation', () => {
  test('accepts the complete neutral output fixture', async () => {
    await expect(validateBuild(await createFixture())).resolves.toBeUndefined();
  });

  test('accepts additional routes', async () => {
    const fixture = await createFixture();
    await mkdir(join(fixture, 'work'));
    await writeFile(join(fixture, 'work/index.html'), '<main>Our work</main>');
    await expect(validateBuild(fixture)).resolves.toBeUndefined();
  });

  test('reports a missing required output path', async () => {
    const fixture = await createFixture();
    await rm(join(fixture, 'site.webmanifest'));
    await expect(validateBuild(fixture)).rejects.toThrow('site.webmanifest');
  });

  test('reports a missing social sharing image', async () => {
    const fixture = await createFixture();
    await rm(join(fixture, 'social-card.png'));
    await expect(validateBuild(fixture)).rejects.toThrow('social-card.png');
  });

  test('rejects unresolved generator tokens', async () => {
    const fixture = await createFixture();
    const unresolvedToken = '__FORGE_' + 'SITE_NAME__';
    await writeFile(join(fixture, 'index.html'), `<p>${unresolvedToken}</p>`);
    await expect(validateBuild(fixture)).rejects.toThrow(unresolvedToken);
  });
});

const dev = resolveDeployment('dev');
const devPaths = requiredPaths.filter((path) => !path.startsWith('admin/') && !path.startsWith('sitemap'));
const devHead = '<meta name="robots" content="noindex, nofollow">';

const createDevFixture = async () => {
  const fixture = await mkdtemp(join(tmpdir(), 'forge-dev-build-output-'));
  fixtures.push(fixture);
  for (const path of devPaths) {
    await writeFile(join(fixture, path), path.endsWith('.html') ? `<!doctype html><head>${devHead}</head>` : 'Forge\n');
  }
  await writeFile(join(fixture, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  return fixture;
};

describe('dev build validation', () => {
  test('accepts a private dev artifact', async () => {
    await expect(validateBuild(await createDevFixture(), dev)).resolves.toBeUndefined();
  });

  test('rejects a page without noindex, nofollow', async () => {
    const fixture = await createDevFixture();
    await writeFile(join(fixture, '404.html'), '<!doctype html><head><meta name="robots" content="noindex"></head>');
    await expect(validateBuild(fixture, dev)).rejects.toThrow('404.html');
  });

  test('rejects a robots.txt that allows crawling', async () => {
    const fixture = await createDevFixture();
    await writeFile(join(fixture, 'robots.txt'), 'User-agent: *\nAllow: /\n');
    await expect(validateBuild(fixture, dev)).rejects.toThrow('robots.txt');
  });

  test('rejects a sitemap', async () => {
    const fixture = await createDevFixture();
    await writeFile(join(fixture, 'sitemap-index.xml'), '<urlset/>');
    await expect(validateBuild(fixture, dev)).rejects.toThrow('sitemap-index.xml');
  });

  test('rejects a sitemap reference', async () => {
    const fixture = await createDevFixture();
    await writeFile(
      join(fixture, 'robots.txt'),
      'User-agent: *\nDisallow: /\nSitemap: https://example.com/sitemap-index.xml\n',
    );
    await expect(validateBuild(fixture, dev)).rejects.toThrow(/sitemap/i);
    const page = await createDevFixture();
    await writeFile(join(page, 'index.html'), `<head>${devHead}<link rel="sitemap" href="/sitemap-index.xml"></head>`);
    await expect(validateBuild(page, dev)).rejects.toThrow('index.html');
  });

  test('rejects JSON-LD', async () => {
    const fixture = await createDevFixture();
    await writeFile(
      join(fixture, 'index.html'),
      `<head>${devHead}<script type="application/ld+json">{}</script></head>`,
    );
    await expect(validateBuild(fixture, dev)).rejects.toThrow('index.html');
  });

  test('rejects the content manager and its assets', async () => {
    const fixture = await createDevFixture();
    await mkdir(join(fixture, 'admin/formatter'), { recursive: true });
    await writeFile(join(fixture, 'admin/formatter/policy.json'), '{}');
    await expect(validateBuild(fixture, dev)).rejects.toThrow('admin/formatter/policy.json');
  });

  test('rejects script files, such as the CMS bundle', async () => {
    const fixture = await createDevFixture();
    await mkdir(join(fixture, '_astro'));
    await writeFile(join(fixture, '_astro/index.js'), 'export {};');
    await expect(validateBuild(fixture, dev)).rejects.toThrow('_astro/index.js');
  });
});
