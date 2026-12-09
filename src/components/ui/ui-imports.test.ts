import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { isAbsolute, join, relative, resolve } from 'node:path';

import { expect, test } from 'vitest';

// The ui library must stay generic: props and slots only, never site content or config. Every
// import must resolve inside this folder, to an installed package or to an Astro built-in module
// other than `astro:content`. Anything else (`../`, absolute paths, path aliases such as `@/` or
// `~/`, `src/…`) fails.
const uiDirectory = import.meta.dirname;
const projectRoot = resolve(uiDirectory, '../../..');
const sources = readdirSync(uiDirectory).filter((file) => /\.(astro|ts)$/.test(file) && !file.endsWith('.test.ts'));
const importPattern = /\bimport\s*\(?\s*['"]([^'"]+)['"]|\b(?:import|export)\b[^'";]*?\bfrom\s*['"]([^'"]+)['"]/g;
const packagePattern = /^(?:@[a-z0-9][\w.-]*\/)?[a-z0-9][\w.-]*/i;

const importsOf = (source: string) =>
  [...source.matchAll(importPattern)].map((match) => (match[1] ?? match[2]) as string);

const isAllowedImport = (specifier: string): boolean => {
  if (specifier.startsWith('astro:')) return specifier !== 'astro:content';
  if (specifier.startsWith('.')) {
    const target = relative(uiDirectory, resolve(uiDirectory, specifier));
    return target !== '' && !target.startsWith('..') && !isAbsolute(target);
  }
  const packageName = packagePattern.exec(specifier)?.[0];
  return packageName !== undefined && existsSync(join(projectRoot, 'node_modules', packageName, 'package.json'));
};

test('finds the ui components to check', () => {
  expect(sources).toEqual(expect.arrayContaining(['Button.astro', 'Card.astro', 'Section.astro']));
});

test('finds static, re-exported and dynamic imports', () => {
  const source = `import A from './A.astro';\nimport type {\n  B,\n} from "b";\nexport { c } from './c';\nimport 'e';\nexport const f = 'g';\nawait import('d');`;
  expect(importsOf(source)).toEqual(['./A.astro', 'b', './c', 'e', 'd']);
});

test.each([
  ['./Container.astro', true],
  ['./button-classes', true],
  ['astro:assets', true],
  ['astro/types', true],
  ['astro:content', false],
  ['../../content/entries', false],
  ['./../sections/Hero.astro', false],
  ['@/config/site', false],
  ['~/lib/paths', false],
  ['#config', false],
  ['src/lib/paths', false],
  ['/src/lib/paths', false],
  ['not-an-installed-package', false],
])('allows %s: %s', (specifier, allowed) => {
  expect(isAllowedImport(specifier)).toBe(allowed);
});

test.each(sources)('%s imports nothing outside the ui library except packages and Astro modules', (file) => {
  for (const specifier of importsOf(readFileSync(join(uiDirectory, file), 'utf8'))) {
    expect(isAllowedImport(specifier), `${file} imports ${specifier}`).toBe(true);
  }
});
