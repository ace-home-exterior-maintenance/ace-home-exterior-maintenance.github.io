import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { type BrowserContext, type Page, expect, test as base } from '@playwright/test';
import { parseFrontmatter } from 'astro/markdown';

import { contentModels } from '../src/config/content-models/registry';
import { resolvePreviewPath } from './support/site';

// A fresh profile per test gives Sveltia an empty origin private file system and no saved sign-in.
const test = base.extend({
  page: async ({ playwright, browserName, baseURL }, use) => {
    const profile = await mkdtemp(join(tmpdir(), 'cms-'));
    let context: BrowserContext | undefined;
    try {
      context = await playwright[browserName].launchPersistentContext(profile, { baseURL });
      await use(await context.newPage());
    } finally {
      await context?.close();
      await rm(profile, { recursive: true, force: true });
    }
  },
});

const contentFiles = readdirSync('src/content', { recursive: true })
  .map(String)
  .filter((path) => path.endsWith('.md'))
  .map((path) => `src/content/${path}`);

type Fields = Record<string, object>;

/** The model fields for a content file, in model (and so CMS form) order. */
const modelFields = (path: string): Fields => {
  for (const model of contentModels) {
    if ('folder' in model) {
      if (path.startsWith(`${model.folder}/`)) return model.fields;
      continue;
    }
    const files: readonly { path: string; fields: Fields }[] =
      'files' in model ? model.files : [{ ...model.file, fields: model.fields }];
    const file = files.find((candidate) => candidate.path === path);
    if (file) return file.fields;
  }
  throw new Error(`No content model for ${path}`);
};

/** The model's defaults for fields the file leaves out; the CMS writes them on save. */
const defaultsFor = (fields: Fields, data: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(fields)
      .filter(([name, field]) => 'default' in field && !Object.hasOwn(data, name))
      .map(([name, field]) => [name, 'default' in field ? field.default : undefined]),
  );

const cliFormat = (path: string, source: string) =>
  execFileSync('node_modules/.bin/oxfmt', ['--stdin-filepath', path], { input: source, encoding: 'utf8' });

const readSavedFile = (page: Page, path: string) =>
  page.evaluate(async (path) => {
    const parts = path.split('/');
    const name = parts.pop() ?? '';
    let folder = await navigator.storage.getDirectory();
    for (const part of parts) folder = await folder.getDirectoryHandle(part);
    return (await (await folder.getFileHandle(name)).getFile()).text();
  }, path);

const edits = [
  {
    path: 'src/content/services/pressure-washing.md',
    collection: 'Services',
    entry: /^Pressure washing/u,
    field: 'Summary',
    key: 'summary',
    value: 'Driveways, walkways and siding, washed clean by the crew.',
  },
  {
    path: 'src/content/plans/weekly.md',
    collection: 'Mowing plans',
    entry: /^Weekly/u,
    field: 'Visits summary',
    key: 'visitsSummary',
    value: 'About 42 visits a year.',
  },
  {
    path: 'src/content/sections/hero.md',
    collection: 'Page sections',
    entry: /^Hero/u,
    field: 'Intro',
    key: 'intro',
    value: 'Lawn mowing and exterior care for homes in {nearbyAreas}, from a local crew.',
  },
  {
    path: 'src/content/business.md',
    collection: 'Business',
    entry: /^Business details/u,
    field: 'Phone',
    key: 'phone',
    value: '770-715-9158',
  },
] as const;

/** Opens the built content manager on a local repository seeded with every content file, with GitHub blocked. */
const openLocalRepository = async (page: Page) => {
  const githubRequests: string[] = [];
  await page.route(/^https:\/\/([^/]+\.)?github[a-z]*\.com\//u, (route) => {
    githubRequests.push(route.request().url());
    return route.abort();
  });
  await page.addInitScript(() => {
    Object.defineProperty(window, 'showDirectoryPicker', { value: () => navigator.storage.getDirectory() });
  });
  await page.goto(resolvePreviewPath('/admin/'));

  // Seed a local repository with every content file, so references such as the base city resolve.
  await page.evaluate(
    async (files) => {
      const root = await navigator.storage.getDirectory();
      await root.getDirectoryHandle('.git', { create: true });
      for (const { path, source } of files) {
        const parts = path.split('/');
        const name = parts.pop() ?? '';
        let folder = root;
        for (const part of parts) folder = await folder.getDirectoryHandle(part, { create: true });
        const writer = await (await folder.getFileHandle(name, { create: true })).createWritable();
        await writer.write(source);
        await writer.close();
      }
    },
    contentFiles.map((path) => ({ path, source: readFileSync(path, 'utf8') })),
  );

  await page.getByRole('button', { name: 'Work with Local Repository' }).click();
  return { editor: page.getByRole('group', { name: 'Content Editor' }), githubRequests };
};

test('the content manager saves formatted, valid entries in model field order', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Sveltia’s local repository needs the Chromium file system API.');
  test.setTimeout(120_000);

  const { editor, githubRequests } = await openLocalRepository(page);

  for (const { path, collection, entry, field, key, value } of edits) {
    await test.step(path, async () => {
      await page.getByRole('treeitem', { name: new RegExp(`^${collection}\\b`, 'u') }).click();
      await page.getByRole('row', { name: entry }).click();
      await editor.getByRole('textbox', { name: field, exact: true }).fill(value);
      await editor.getByRole('button', { name: 'Save', exact: true }).click();
      await expect(editor).not.toBeVisible();

      const saved = await readSavedFile(page, path);
      const original = parseFrontmatter(readFileSync(path, 'utf8')).frontmatter;
      const { frontmatter } = parseFrontmatter(saved);

      expect(saved, 'formatted as the CLI formats it').toBe(cliFormat(path, saved));
      const fields = modelFields(path);
      expect(frontmatter, 'only the edited field changed').toEqual({
        ...original,
        ...defaultsFor(fields, original),
        [key]: value,
      });
      expect(Object.keys(frontmatter), 'in model field order').toEqual(
        Object.keys(fields).filter((name) => Object.hasOwn(frontmatter, name)),
      );
    });
  }

  // Sveltia may check the GitHub status page (blocked too); the saves never reach the GitHub API.
  expect(githubRequests.filter((url) => new URL(url).hostname === 'api.github.com')).toEqual([]);
});

test('a formatting failure keeps the edit and the file, and Save can be retried', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Sveltia’s local repository needs the Chromium file system API.');
  test.setTimeout(60_000);
  const { path, collection, entry, field, value } = edits[2];
  const { editor } = await openLocalRepository(page);
  const policy = '**/admin/formatter/policy.json';
  await page.route(policy, (route) => route.abort());

  await page.getByRole('treeitem', { name: new RegExp(`^${collection}\\b`, 'u') }).click();
  await page.getByRole('row', { name: entry }).click();
  const input = editor.getByRole('textbox', { name: field, exact: true });
  await input.fill(value);
  await editor.getByRole('button', { name: 'Save', exact: true }).click();

  const alert = page.getByRole('alertdialog');
  await expect(alert).toContainText('Formatting failed');
  await expect(alert).toContainText('Your edits are still in the editor.');
  expect(await readSavedFile(page, path)).toBe(readFileSync(path, 'utf8'));
  await alert.getByRole('button', { name: 'OK', exact: true }).press('Enter');
  await expect(input).toHaveValue(value);

  await page.unroute(policy);
  await editor.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(editor).not.toBeVisible();
  const saved = await readSavedFile(page, path);
  expect(saved).toBe(cliFormat(path, saved));
  expect(saved).toContain(value);
});
