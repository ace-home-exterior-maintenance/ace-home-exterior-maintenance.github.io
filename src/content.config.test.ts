import { describe, expect, it } from 'vitest';

import { collections } from './content.config';
import plans from './content/plans.json';
import processSteps from './content/process-steps.json';
import { parsePlans, parseProcessSteps } from './lib/content/plans';
import { serviceSchema } from './lib/content/services';
import { areaSchema } from './lib/service-areas';

describe('areas collection schema', () => {
  it('is registered as the areas collection', () => {
    expect(collections.areas.schema).toBe(areaSchema);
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

describe('plans and process steps collections', () => {
  it('registers the plans and process steps collections', () => {
    expect(Object.keys(collections)).toEqual(expect.arrayContaining(['plans', 'processSteps']));
  });

  it('ships plans whose quote-form services match the form options', () => {
    expect(parsePlans(plans).map((plan) => plan.service)).toEqual(['weekly-mowing', 'biweekly-mowing']);
  });

  it('ships three process steps in order', () => {
    expect(parseProcessSteps(processSteps).map((step) => step.title)).toEqual([
      'Free walk-through',
      'Written proposal',
      'One flat bill',
    ]);
  });
});

describe('services collection', () => {
  it('checks its entries with the service schema', () => {
    expect(collections.services.schema).toBe(serviceSchema);
  });
});
