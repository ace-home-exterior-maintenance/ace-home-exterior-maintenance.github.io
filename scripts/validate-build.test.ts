import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterEach, describe, expect, test } from 'vitest';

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
