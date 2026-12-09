import { expect, test } from 'vitest';

import { defineSiteConfig, type SiteConfig } from './site.ts';

const validConfig = {
  author: 'Example Author',
  repository: 'example/site',
  url: 'https://example.com',
  language: 'en',
} satisfies SiteConfig;

test('freezes valid site settings', () => {
  expect(Object.isFrozen(defineSiteConfig(validConfig))).toBe(true);
});

test('rejects an empty language', () => {
  expect(() => defineSiteConfig({ ...validConfig, language: '  ' })).toThrow(/language must not be empty/);
});

test('rejects control characters in optional text', () => {
  expect(() => defineSiteConfig({ ...validConfig, author: 'Example\u0000Author' })).toThrow(/control characters/);
});

test('requires an absolute HTTPS canonical URL', () => {
  expect(defineSiteConfig(validConfig).url).toBe('https://example.com');
  expect(() => defineSiteConfig({ ...validConfig, url: 'example.com' })).toThrow(/url must be an absolute HTTPS URL/);
});
