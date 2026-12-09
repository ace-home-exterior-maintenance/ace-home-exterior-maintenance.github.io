import { describe, expect, it } from 'vitest';

import { parsePlans, parseProcessSteps, planQuoteHref } from './plans';

const weekly = {
  id: 'weekly',
  name: 'Weekly',
  badge: 'Most popular',
  visitsSummary: 'About 40 visits a year.',
  inclusions: ['Mowed every week, March through October'],
  service: 'weekly-mowing',
  order: 1,
};

const biweekly = {
  id: 'biweekly',
  name: 'Biweekly',
  visitsSummary: 'About 20 visits a year.',
  inclusions: ['Mowed every other week in the growing season'],
  service: 'biweekly-mowing',
  order: 2,
};

describe('mowing plans content', () => {
  it('accepts valid plans, with the badge optional', () => {
    expect(parsePlans([weekly, biweekly])).toEqual([weekly, biweekly]);
  });

  it('returns plans in display order', () => {
    expect(parsePlans([biweekly, weekly]).map((plan) => plan.name)).toEqual(['Weekly', 'Biweekly']);
  });

  it('rejects a plan without inclusions', () => {
    const { inclusions: _omitted, ...withoutInclusions } = biweekly;
    expect(() => parsePlans([weekly, withoutInclusions])).toThrow();
    expect(() => parsePlans([weekly, { ...biweekly, inclusions: [] }])).toThrow();
  });

  it('rejects a service value that is not a URL-safe slug', () => {
    expect(() => parsePlans([{ ...weekly, service: 'Weekly mowing' }])).toThrow();
  });

  it('rejects two plans with the same order', () => {
    expect(() => parsePlans([weekly, { ...biweekly, order: 1 }])).toThrow(/order/u);
  });

  it('rejects two plans with the same quote-form service', () => {
    expect(() => parsePlans([weekly, { ...biweekly, service: 'weekly-mowing' }])).toThrow(/service/u);
  });
});

describe('process steps content', () => {
  const walkThrough = {
    id: 'walk-through',
    order: 1,
    title: 'Free walk-through',
    description: 'We measure the property with you.',
  };
  const proposal = {
    id: 'proposal',
    order: 2,
    title: 'Written proposal',
    description: 'Weekly or biweekly, plus any extras.',
  };

  it('accepts valid steps', () => {
    expect(parseProcessSteps([walkThrough, proposal])).toEqual([walkThrough, proposal]);
  });

  it('returns steps in display order', () => {
    expect(parseProcessSteps([proposal, walkThrough]).map((step) => step.order)).toEqual([1, 2]);
  });

  it('rejects a step without a title', () => {
    const { title: _omitted, ...withoutTitle } = proposal;
    expect(() => parseProcessSteps([withoutTitle])).toThrow();
  });

  it('rejects two steps with the same order', () => {
    expect(() => parseProcessSteps([walkThrough, { ...proposal, order: 1 }])).toThrow(/order/u);
  });
});

describe('planQuoteHref', () => {
  it('links to the quote section with the service in the query string', () => {
    expect(planQuoteHref('weekly-mowing')).toBe('/?service=weekly-mowing#quote');
  });
});
