import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { expect, test } from 'vitest';

// Every ui component needs an entry in the component catalogue, with its props and an example.
const uiDirectory = import.meta.dirname;
const components = readdirSync(uiDirectory)
  .filter((file) => file.endsWith('.astro'))
  .map((file) => file.replace(/\.astro$/, ''));
const catalogue = readFileSync(join(uiDirectory, '../../../docs/components.md'), 'utf8');

/** The catalogue's `## Name` entries, each with the text up to the next entry. */
const entries = new Map(
  catalogue
    .split(/^## /m)
    .slice(1)
    .map((entry) => [entry.slice(0, entry.indexOf('\n')).trim(), entry] as const),
);

test('finds the ui components to check', () => {
  expect(components).toEqual(expect.arrayContaining(['Button', 'Card', 'Section']));
});

test.each(components)('the catalogue has an entry for %s with props and an example', (component) => {
  const entry = entries.get(component);
  expect(entry, `docs/components.md has no "## ${component}" entry`).toBeDefined();
  expect(entry, `the ${component} entry has no props table`).toMatch(/^\| Prop\b/m);
  expect(entry, `the ${component} entry has no Astro example`).toMatch(
    new RegExp(`^\`\`\`astro\\n[^]*<${component}\\b[^]*?\\n\`\`\`$`, 'm'),
  );
});

test('the catalogue lists only existing ui components', () => {
  expect([...entries.keys()].sort()).toEqual([...components].sort());
});
