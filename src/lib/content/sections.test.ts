import { describe, expect, it } from 'vitest';

import { parseSection, sectionNames } from './sections';

const quote = {
  eyebrow: 'Contact',
  heading: 'Request a proposal',
  intro: 'We will walk the property.',
  contactPrompt: 'Prefer to call?',
  formLabel: 'Proposal request',
  fields: {
    name: { label: 'Name', hint: 'Who to ask for.', error: 'Enter your name.' },
    phone: { label: 'Phone', hint: 'We call to book.', error: 'Enter a phone number.' },
    email: { label: 'Email (optional)', hint: 'For the proposal.', error: 'Enter a valid email.' },
    address: { label: 'Street address', hint: 'The property.', error: 'Enter the address.' },
    service: { label: 'Service', hint: 'The closest match.' },
    message: { label: 'Anything we should know', hint: 'Gate codes or pets.' },
  },
  planOptionLabel: '{plan} mowing',
  otherOptionLabel: 'Something else',
  submitLabel: 'Request my proposal',
  fallbackMessage: 'Not sent yet; call {phone}.',
  fallbackRetryPrompt: 'If it didn’t open, {retryLink}.',
  fallbackRetryLabel: 'open the email again',
};

const header = {
  navigation: [{ label: 'Plans', href: '/#plans' }],
  primaryNavigationLabel: 'Primary navigation',
  mobileNavigationLabel: 'Mobile navigation',
  menuLabel: 'Menu',
  skipLinkLabel: 'Skip to content',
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

  it('parses the quote section with its field labels and hints', () => {
    const { fields } = parseSection('quote', quote);
    expect(fields.email.label).toBe('Email (optional)');
    expect(fields.message.hint).toBe('Gate codes or pets.');
  });

  it('parses the header with its navigation landmark names', () => {
    expect(parseSection('header', header).mobileNavigationLabel).toBe('Mobile navigation');
  });

  it('parses the header’s skip link text', () => {
    expect(parseSection('header', header).skipLinkLabel).toBe('Skip to content');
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
      { ...quote, fields: { ...quote.fields, phone: { label: 'Phone', hint: 'We call to book.' } } },
    ],
    ['a header without a mobile navigation name', 'header', { ...header, mobileNavigationLabel: '' }],
    ['missing-page copy without a page title', 'not-found', { ...notFound, title: undefined }],
    [
      'a retry prompt without its {retryLink} placeholder',
      'quote',
      { ...quote, fallbackRetryPrompt: 'If it didn’t open,' },
    ],
    ['a header without skip link text', 'header', { ...header, skipLinkLabel: ' ' }],
    ['a quote field without a hint', 'quote', { ...quote, fields: { ...quote.fields, service: { label: 'Service' } } }],
  ] as const)('rejects %s', (_label, name, data) => {
    expect(() => parseSection(name, data)).toThrow();
  });
});
