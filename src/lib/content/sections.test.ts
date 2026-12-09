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
  fallbackRetryPrompt: 'If it didn’t open,',
  fallbackRetryLabel: 'open the email again',
};

describe('section copy', () => {
  it('lists every landing-page section in page order', () => {
    expect(sectionNames).toEqual(['header', 'hero', 'services', 'plans', 'areas', 'quote', 'footer']);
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

  it.each([
    ['a blank heading', 'areas', { heading: ' ', intro: 'Based in {baseCity}.' }],
    ['a missing intro', 'areas', { heading: 'Where we work' }],
    ['no navigation links', 'header', { navigation: [], menuLabel: 'Menu' }],
    ['a navigation link without an href', 'header', { navigation: [{ label: 'Plans' }], menuLabel: 'Menu' }],
    [
      'a checked quote field without an error message',
      'quote',
      { ...quote, fields: { ...quote.fields, phone: { label: 'Phone', hint: 'We call to book.' } } },
    ],
    ['a quote field without a hint', 'quote', { ...quote, fields: { ...quote.fields, service: { label: 'Service' } } }],
  ] as const)('rejects %s', (_label, name, data) => {
    expect(() => parseSection(name, data)).toThrow();
  });
});
