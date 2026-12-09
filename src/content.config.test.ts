import { describe, expect, it } from 'vitest';

import { areaSchema, collections } from './content.config';

describe('areas collection schema', () => {
  it('is registered as the areas collection', () => {
    expect(collections.areas).toBeDefined();
  });

  it('parses a valid area and defaults baseCity to false', () => {
    expect(areaSchema.parse({ name: 'Alpharetta', state: 'GA', order: 2 })).toEqual({
      name: 'Alpharetta',
      state: 'GA',
      order: 2,
      baseCity: false,
    });
  });

  it('parses the base city', () => {
    expect(areaSchema.parse({ name: 'Roswell', state: 'GA', order: 1, baseCity: true }).baseCity).toBe(true);
  });

  it.each([
    ['a missing name', { state: 'GA', order: 1 }],
    ['a blank name', { name: '  ', state: 'GA', order: 1 }],
    ['a missing state', { name: 'Milton', order: 1 }],
    ['a state that is not a two-letter code', { name: 'Milton', state: 'Georgia', order: 1 }],
    ['a lowercase state', { name: 'Milton', state: 'ga', order: 1 }],
    ['a missing order', { name: 'Milton', state: 'GA' }],
    ['a fractional order', { name: 'Milton', state: 'GA', order: 1.5 }],
    ['a negative order', { name: 'Milton', state: 'GA', order: -1 }],
    ['a non-boolean baseCity', { name: 'Milton', state: 'GA', order: 1, baseCity: 'yes' }],
  ])('rejects %s', (_label, entry) => {
    expect(areaSchema.safeParse(entry).success).toBe(false);
  });
});
