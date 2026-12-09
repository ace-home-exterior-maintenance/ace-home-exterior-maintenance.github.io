import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { expect, test } from 'vitest';

// The ui library must stay generic: props and slots only, never site content or config.
const uiDirectory = import.meta.dirname;
const sources = readdirSync(uiDirectory).filter((file) => /\.(astro|ts)$/.test(file) && !file.endsWith('.test.ts'));
const importPattern = /\bimport\b[^'"]*['"]([^'"]+)['"]/g;

const importsOf = (file: string) =>
  [...readFileSync(join(uiDirectory, file), 'utf8').matchAll(importPattern)].map((match) => match[1]);

test('finds the ui components to check', () => {
  expect(sources).toEqual(expect.arrayContaining(['Button.astro', 'Card.astro', 'Section.astro']));
});

test.each(sources)('%s imports nothing outside the ui library except packages', (file) => {
  for (const specifier of importsOf(file)) {
    expect(specifier, `${file} imports ${specifier}`).not.toMatch(/^\.\.\/|^astro:content$/);
  }
});
