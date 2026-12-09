import { describe, expect, it } from 'vitest';

import { fillTemplate, templateParts } from './template';

describe('content templates', () => {
  it('fills named placeholders with values', () => {
    expect(fillTemplate('Based in {baseCity}, serving {count} areas.', { baseCity: 'Roswell', count: 6 })).toBe(
      'Based in Roswell, serving 6 areas.',
    );
  });

  it('leaves text without placeholders unchanged', () => {
    expect(fillTemplate('Where we work', {})).toBe('Where we work');
  });

  it('rejects a placeholder it has no value for, naming it', () => {
    expect(() => fillTemplate('Call {phoneNumber}', { phone: '770-555-0100' })).toThrow(/\{phoneNumber\}/u);
  });

  it('splits a template into text and placeholders, so a value can be rendered as markup', () => {
    expect(templateParts('call us at {phone}. Thanks', { phone: '770-555-0100' })).toEqual([
      'call us at ',
      { name: 'phone', value: '770-555-0100' },
      '. Thanks',
    ]);
  });
});
