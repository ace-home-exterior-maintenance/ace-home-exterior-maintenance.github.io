import { describe, expect, test } from 'vitest';

import { parseServices, serviceSchema } from './services';

const pressureWashing = {
  title: 'Pressure washing',
  summary: 'Driveways, walks, patios and siding.',
  order: 3,
  icon: 'pressure-washing',
  quoteService: { value: 'pressure-washing', label: 'Pressure washing' },
};

const turfCare = {
  title: 'Turf care program',
  summary: '9 rounds of fertilizer, weed control and lime a year.',
  order: 2,
  icon: 'turf',
  quoteService: { value: 'turf-care', label: 'Turf care program' },
  details: 'Applied by a licensed applicator.',
  link: { label: 'Add turf care to my proposal', href: '/#quote' },
  rounds: [
    { dates: 'Jan 1 to Feb 10', treatment: 'Pre-emergent weed control.' },
    { dates: 'Nov 21 to Dec 31', treatment: 'Lime to balance the soil for next season.' },
  ],
};

describe('service entries', () => {
  test('a plain service parses and is not featured by default', () => {
    expect(serviceSchema.parse(pressureWashing)).toEqual({ ...pressureWashing, featured: false });
  });

  test('a featured service keeps its highlights and link', () => {
    const mowing = {
      title: 'Lawn mowing',
      summary: 'Mowed, trimmed, edged and blown off on every visit.',
      order: 1,
      icon: 'mowing',
      featured: true,
      highlights: ['Weekly or biweekly, all year'],
      link: { label: 'See mowing plans', href: '/#plans' },
    };

    expect(serviceSchema.parse(mowing)).toEqual(mowing);
  });

  test('a program keeps its rounds in order', () => {
    expect(serviceSchema.parse(turfCare).rounds?.map((round) => round.dates)).toEqual([
      'Jan 1 to Feb 10',
      'Nov 21 to Dec 31',
    ]);
  });

  test.each(['title', 'summary', 'order', 'icon'])('an entry without %s is rejected', (field) => {
    const entry: Record<string, unknown> = { ...pressureWashing };
    delete entry[field];

    expect(serviceSchema.safeParse(entry).success).toBe(false);
  });

  test.each([
    ['an empty title', { title: ' ' }],
    ['a fractional order', { order: 1.5 }],
    ['an unknown icon', { icon: 'rocket' }],
    ['a quote value that is not a slug', { quoteService: { value: 'Pressure Washing', label: 'Pressure washing' } }],
    ['a quote service without a label', { quoteService: { value: 'pressure-washing' } }],
    ['a link without an href', { link: { label: 'See more' } }],
  ])('an entry with %s is rejected', (_name, override) => {
    expect(serviceSchema.safeParse({ ...pressureWashing, ...override }).success).toBe(false);
  });

  test.each([
    ['an empty rounds list', []],
    ['a round without dates', [{ treatment: 'Lime.' }]],
    ['a round without a treatment', [{ dates: 'Jan 1 to Feb 10' }]],
    ['a round with blank text', [{ dates: 'Jan 1 to Feb 10', treatment: '' }]],
    ['a round that is not an object', ['Lime.']],
  ])('an entry with %s is rejected', (_name, rounds) => {
    expect(serviceSchema.safeParse({ ...turfCare, rounds }).success).toBe(false);
  });
});

describe('the services list', () => {
  test('is returned in display order', () => {
    expect(parseServices([pressureWashing, turfCare]).map((service) => service.title)).toEqual([
      'Turf care program',
      'Pressure washing',
    ]);
  });

  test('rejects two services with the same order', () => {
    expect(() => parseServices([turfCare, { ...pressureWashing, order: 2 }])).toThrow(/unique order/u);
  });

  test('rejects two services with the same quote value', () => {
    const duplicate = { ...pressureWashing, quoteService: { value: 'turf-care', label: 'Turf again' } };
    expect(() => parseServices([turfCare, duplicate])).toThrow(/unique quote value/u);
  });

  test('allows several services without a quote value', () => {
    const { quoteService: _omitted, ...debris } = pressureWashing;
    expect(parseServices([debris, { ...debris, order: 4 }])).toHaveLength(2);
  });

  test('rejects a second program with rounds', () => {
    const secondProgram = { ...turfCare, order: 5, quoteService: { value: 'shrub-care', label: 'Shrub care' } };
    expect(() => parseServices([turfCare, secondProgram])).toThrow(/only one service can have rounds/u);
  });
});
