import { expect, test } from 'vitest';

import { siteThemes, themeColor } from './site-theme.ts';

test('defines exactly one theme, a light default', () => {
  expect(siteThemes).toHaveLength(1);
  expect(siteThemes[0]).toMatchObject({ name: 'ace', default: true, prefersdark: false, 'color-scheme': 'light' });
});

test('uses the cream base color for the browser theme color', () => {
  expect(themeColor).toBe('#FBF8EF');
  expect(themeColor).toBe(siteThemes[0]?.['--color-base-100']);
});
