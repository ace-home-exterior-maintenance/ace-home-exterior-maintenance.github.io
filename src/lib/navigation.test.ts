import { expect, test } from 'vitest';

import { isExternalHref } from './navigation.ts';

test('treats only absolute HTTP URLs as external', () => {
  expect(isExternalHref('https://example.com')).toBe(true);
  expect(isExternalHref('/contact/')).toBe(false);
  expect(isExternalHref('/#quote')).toBe(false);
});
