import { readFileSync } from 'node:fs';

import { expect, test } from 'vitest';
import { parse } from 'yaml';

interface Group {
  'applies-to'?: 'version-updates' | 'security-updates';
  patterns?: string[];
  'exclude-patterns'?: string[];
  'update-types'?: string[];
}

interface Update {
  'package-ecosystem': string;
  schedule: { interval: string };
  groups?: Record<string, Group>;
}

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const { updates } = parse(read('.github/dependabot.yml')) as { updates: Update[] };

const globToRegExp = (glob: string) =>
  new RegExp(`^${glob.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`);
const matches = (group: Group, name: string) =>
  (group.patterns ?? []).some((pattern) => globToRegExp(pattern).test(name)) &&
  !(group['exclude-patterns'] ?? []).some((pattern) => globToRegExp(pattern).test(name));

const groupsFor = (update: Update, appliesTo: 'version-updates' | 'security-updates') =>
  Object.entries(update.groups ?? {}).filter(([, group]) => (group['applies-to'] ?? 'version-updates') === appliesTo);

test('checks every ecosystem monthly', () => {
  expect(updates.length).toBeGreaterThan(0);
  for (const update of updates) expect(update.schedule.interval, update['package-ecosystem']).toBe('monthly');
});

test('sends one grouped pull request per ecosystem, for version and security updates', () => {
  for (const update of updates) {
    for (const appliesTo of ['version-updates', 'security-updates'] as const) {
      const groups = groupsFor(update, appliesTo);
      expect(groups, `${update['package-ecosystem']} ${appliesTo}`).toHaveLength(1);
      expect(groups[0]?.[1].patterns).toEqual(['*']);
      expect(groups[0]?.[1]['exclude-patterns']).toBeUndefined();
    }
  }
  const npmVersionGroup = groupsFor(
    updates.find((u) => u['package-ecosystem'] === 'npm')!,
    'version-updates',
  )[0]?.[1];
  expect(npmVersionGroup?.['update-types']).toEqual(['major', 'minor', 'patch']);
});

test('Dependabot updates oxfmt and the CMS browser formatter together, in one group', () => {
  const npm = updates.find((update) => update['package-ecosystem'] === 'npm');
  expect(npm).toBeDefined();
  for (const appliesTo of ['version-updates', 'security-updates'] as const) {
    // Groups match in order: each package lands in the first group that matches it.
    const firstMatch = (name: string) => groupsFor(npm!, appliesTo).find(([, group]) => matches(group, name))?.[0];
    expect(firstMatch('oxfmt'), appliesTo).toBeDefined();
    expect(firstMatch('@rm-industries/browser-oxfmt'), appliesTo).toBe(firstMatch('oxfmt'));
  }
});

test('pins oxfmt to the exact version the CMS browser formatter supports', () => {
  const manifest = JSON.parse(read('package.json')) as { devDependencies: Record<string, string> };
  const formatter = JSON.parse(read('node_modules/@rm-industries/browser-oxfmt/package.json')) as {
    peerDependencies: Record<string, string>;
  };
  expect(manifest.devDependencies.oxfmt).toBe(formatter.peerDependencies.oxfmt);
});
