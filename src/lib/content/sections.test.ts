import { describe, expect, it } from 'vitest';

import { parseSection, sectionNames } from './sections';

const quote = {
  eyebrow: 'Contact',
  heading: 'Request a proposal',
  intro: 'We will walk the property.',
  contactPrompt: 'Prefer to call?',
  formLabel: 'Proposal request',
  fields: {
    name: { label: 'Name', error: 'Enter your name.' },
    phone: { label: 'Phone', error: 'Enter a phone number.' },
    email: { label: 'Email (optional)', error: 'Enter a valid email.' },
    address: { label: 'Street address', error: 'Enter the address.' },
    service: { label: 'Service' },
    message: { label: 'Anything we should know' },
  },
  planOptionLabel: '{plan} mowing',
  otherOptionLabel: 'Something else',
  submitLabel: 'Request my proposal',
  fallbackMessage: 'Not sent yet; call {phone}.',
  fallbackRetryPrompt: 'If it didn’t open,',
  fallbackRetryLabel: 'open the email again',
};

const header = {
  navigation: [{ label: 'Plans', href: '/#plans' }],
  primaryNavigationLabel: 'Primary navigation',
  mobileNavigationLabel: 'Mobile navigation',
  menuLabel: 'Menu',
};

const notFound = {
  title: 'Page not found',
  description: 'The requested page could not be found.',
  eyebrow: 'Page not found',
  heading: 'That page is not here.',
  intro: 'The address may have changed.',
  action: { label: 'Return home', href: '/' },
  callLabel: 'or call {phone}',
};

describe('section copy', () => {
  it('lists every landing-page section in page order', () => {
    expect(sectionNames).toEqual(['header', 'hero', 'services', 'plans', 'areas', 'quote', 'footer', 'not-found']);
  });

  it('parses and trims a section', () => {
    expect(parseSection('areas', { heading: ' Where we work ', intro: 'Based in {baseCity}.' })).toEqual({
      heading: 'Where we work',
      intro: 'Based in {baseCity}.',
    });
  });

  it('parses the quote section with its field labels', () => {
    expect(parseSection('quote', quote).fields.email.label).toBe('Email (optional)');
  });

  it('parses the header with its navigation landmark names', () => {
    expect(parseSection('header', header).mobileNavigationLabel).toBe('Mobile navigation');
  });

  it('parses the missing-page copy', () => {
    expect(parseSection('not-found', notFound).action).toEqual({ label: 'Return home', href: '/' });
  });

  it.each([
    ['a blank heading', 'areas', { heading: ' ', intro: 'Based in {baseCity}.' }],
    ['a missing intro', 'areas', { heading: 'Where we work' }],
    ['no navigation links', 'header', { ...header, navigation: [] }],
    ['a navigation link without an href', 'header', { ...header, navigation: [{ label: 'Plans' }] }],
    [
      'a checked quote field without an error message',
      'quote',
      { ...quote, fields: { ...quote.fields, phone: { label: 'Phone' } } },
    ],
    ['a header without a mobile navigation name', 'header', { ...header, mobileNavigationLabel: '' }],
    ['missing-page copy without a page title', 'not-found', { ...notFound, title: undefined }],
  ] as const)('rejects %s', (_label, name, data) => {
    expect(() => parseSection(name, data)).toThrow();
  });
});
