import { readFileSync } from 'node:fs';

import { expect, test } from 'vitest';
import { parse } from 'yaml';

interface Group {
  patterns?: string[];
  'exclude-patterns'?: string[];
}

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const npmUpdates = (
  parse(read('.github/dependabot.yml')) as {
    updates: { 'package-ecosystem': string; groups: Record<string, Group> }[];
  }
).updates.find((update) => update['package-ecosystem'] === 'npm');

test('Dependabot updates oxfmt and the CMS browser formatter together, in one group', () => {
  const groups = Object.entries(npmUpdates?.groups ?? {});
  const [name, group] = groups[0] ?? [];
  // Groups match in order, so the pair's group must come first.
  expect(name).toBe('oxfmt');
  expect(group?.patterns).toEqual(['oxfmt', '@rm-industries/browser-oxfmt']);
  for (const [other, { patterns = [] }] of groups.slice(1)) {
    expect(patterns, other).not.toContain('oxfmt');
    expect(patterns, other).not.toContain('@rm-industries/browser-oxfmt');
  }
});

test('pins oxfmt to the exact version the CMS browser formatter supports', () => {
  const manifest = JSON.parse(read('package.json')) as { devDependencies: Record<string, string> };
  const formatter = JSON.parse(read('node_modules/@rm-industries/browser-oxfmt/package.json')) as {
    peerDependencies: Record<string, string>;
  };
  expect(manifest.devDependencies.oxfmt).toBe(formatter.peerDependencies.oxfmt);
});
