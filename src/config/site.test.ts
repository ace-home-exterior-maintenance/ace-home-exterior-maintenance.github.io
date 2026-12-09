import { expect, test } from 'vitest';

import { defineSiteConfig, type SiteConfig } from './site.ts';

const validConfig = {
  name: 'Example site',
  description: 'An example site description.',
  author: 'Example Author',
  repository: 'example/site',
  url: 'https://example.com',
  business: {
    phone: '770-555-0100',
    email: 'hello@example.com',
    baseCity: 'Roswell',
    region: 'GA',
    serviceAreaSummary: 'Serving Roswell and nearby communities.',
  },
  language: 'en',
  socialImage: '/social-card.svg',
  navigation: [{ label: 'Home', href: '/' }],
  socialLinks: [],
} satisfies SiteConfig;

test('freezes valid editorial configuration', () => {
  const config = defineSiteConfig(validConfig);

  expect(Object.isFrozen(config)).toBe(true);
  expect(Object.isFrozen(config.navigation)).toBe(true);
});

test('rejects an empty site name', () => {
  expect(() => defineSiteConfig({ ...validConfig, name: '  ' })).toThrow(/name must not be empty/);
});

test('rejects control characters in optional text and invalid links', () => {
  expect(() => defineSiteConfig({ ...validConfig, author: 'Example\u0000Author' })).toThrow(/control characters/);
  expect(() => defineSiteConfig({ ...validConfig, navigation: [{ label: ' ', href: '/' }] })).toThrow(
    /navigation\[0\]\.label must not be empty/,
  );
});

test('preserves an Astro-imported social image instead of treating it as an authored path', () => {
  const image = { src: '/project/_astro/social-card.hash.svg' };
  expect(defineSiteConfig({ ...validConfig, socialImage: image }).socialImage).toBe(image);
});

test('derives a tap-to-call link from the displayed phone number', () => {
  const config = defineSiteConfig(validConfig);

  expect(config.business.phone).toBe('770-555-0100');
  expect(config.business.phoneHref).toBe('tel:7705550100');
  expect(Object.isFrozen(config.business)).toBe(true);
});

test('rejects business details that cannot be contacted', () => {
  const withBusiness = (business: Partial<SiteConfig['business']>) => ({
    ...validConfig,
    business: { ...validConfig.business, ...business },
  });

  expect(() => defineSiteConfig(withBusiness({ phone: '555-0100' }))).toThrow(/business\.phone must have 10 digits/);
  expect(() => defineSiteConfig(withBusiness({ email: 'not-an-email' }))).toThrow(/business\.email must be an email/);
  expect(() => defineSiteConfig(withBusiness({ baseCity: ' ' }))).toThrow(/business\.baseCity must not be empty/);
});

test('requires an absolute HTTPS canonical URL', () => {
  expect(defineSiteConfig(validConfig).url).toBe('https://example.com');
  expect(() => defineSiteConfig({ ...validConfig, url: 'example.com' })).toThrow(/url must be an absolute HTTPS URL/);
});
