import { expect, test } from 'vitest';

import { isCurrentPath, isExternalHref } from './navigation.ts';

test('matches exact and nested navigation paths at segment boundaries', () => {
  expect(isCurrentPath('/services/', '/services')).toBe(true);
  expect(isCurrentPath('services/?page=2', '/services/#content')).toBe(true);
  expect(isCurrentPath('/services/example/', '/services/')).toBe(true);
  expect(isCurrentPath('/services-summary/', '/services')).toBe(false);
});

test('matches the home route only at the site root', () => {
  expect(isCurrentPath('/', '/')).toBe(true);
  expect(isCurrentPath('', '/')).toBe(true);
  expect(isCurrentPath('/services/', '/')).toBe(false);
  expect(isCurrentPath('/preview/services/', '/preview/', true)).toBe(false);
  expect(isCurrentPath('/preview/', '/preview/', true)).toBe(true);
});

test('does not treat external URLs as current paths', () => {
  expect(isCurrentPath('/', 'https://example.com')).toBe(false);
  expect(isExternalHref('https://example.com')).toBe(true);
  expect(isExternalHref('/contact/')).toBe(false);
});
