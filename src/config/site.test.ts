import { expect, test } from 'vitest';

import areasContent from '../content/areas.json';
import { defineSiteConfig, site, type SiteConfig } from './site.ts';

const area = (id: string, name: string, order: number, baseCity = false) => ({
  id,
  name,
  state: 'GA',
  order,
  baseCity,
});

const validConfig = {
  name: 'Example site',
  title: 'Example site | Lawn care in Roswell, GA',
  description: 'An example site description.',
  author: 'Example Author',
  repository: 'example/site',
  url: 'https://example.com',
  business: {
    phone: '770-555-0100',
    email: 'hello@example.com',
  },
  areas: [area('roswell', 'Roswell', 1, true), area('milton', 'Milton', 2), area('canton', 'Canton', 3)],
  promises: ['Fully insured'],
  language: 'en',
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

test('derives a tap-to-call link from the displayed phone number', () => {
  const config = defineSiteConfig(validConfig);

  expect(config.business.phone).toBe('770-555-0100');
  expect(config.business.phoneHref).toBe('tel:7705550100');
  expect(config.business.phoneInternational).toBe('+1-770-555-0100');
  expect(Object.isFrozen(config.business)).toBe(true);
});

test('rejects business details that cannot be contacted', () => {
  const withBusiness = (business: Partial<SiteConfig['business']>) => ({
    ...validConfig,
    business: { ...validConfig.business, ...business },
  });

  expect(() => defineSiteConfig(withBusiness({ phone: '555-0100' }))).toThrow(/business\.phone must have 10 digits/);
  expect(() => defineSiteConfig(withBusiness({ email: 'not-an-email' }))).toThrow(/business\.email must be an email/);
});

test('derives the base city, region and area text from the areas', () => {
  const { business } = defineSiteConfig(validConfig);

  expect(business.baseCity).toBe('Roswell');
  expect(business.region).toBe('GA');
  expect(business.serviceAreaSummary).toBe('Based in Roswell, serving Milton and Canton.');
  expect(business.nearbyAreas).toBe('Roswell, Milton, Canton and nearby');
});

test('takes the base city from areas.json, so it matches the areas section', () => {
  const base = areasContent.find((entry) => 'baseCity' in entry && entry.baseCity);

  expect(site.business.baseCity).toBe(base?.name);
  expect(site.business.region).toBe(base?.state);
  expect(site.title).toContain(`${base?.name}, ${base?.state}`);
  for (const entry of areasContent) expect(site.business.serviceAreaSummary).toContain(entry.name);
});

test('rejects a blank hero promise', () => {
  expect(() => defineSiteConfig({ ...validConfig, promises: ['Insured', ' '] })).toThrow(
    /promises\[1\] must not be empty/,
  );
});

test('requires an absolute HTTPS canonical URL', () => {
  expect(defineSiteConfig(validConfig).url).toBe('https://example.com');
  expect(() => defineSiteConfig({ ...validConfig, url: 'example.com' })).toThrow(/url must be an absolute HTTPS URL/);
});
