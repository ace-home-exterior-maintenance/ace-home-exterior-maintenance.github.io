import { describe, expect, it } from 'vitest';

import { listNames, nearbyAreasPhrase, parseServiceAreas } from './service-areas';

const entry = (id: string, name: string, order: number) => ({ id, data: { name, state: 'GA', order } });

describe('parseServiceAreas', () => {
  it('returns the areas sorted by their order field, with their ids', () => {
    const areas = parseServiceAreas([
      entry('canton', 'Canton', 3),
      entry('roswell', 'Roswell', 1),
      entry('milton', 'Milton', 2),
    ]);

    expect(areas.map((area) => area.name)).toEqual(['Roswell', 'Milton', 'Canton']);
    expect(areas[0]).toEqual({ id: 'roswell', name: 'Roswell', state: 'GA', order: 1 });
  });

  it('breaks order ties by name so the result is stable', () => {
    const areas = parseServiceAreas([
      entry('woodstock', 'Woodstock', 2),
      entry('roswell', 'Roswell', 1),
      entry('alpharetta', 'Alpharetta', 2),
    ]);

    expect(areas.map((area) => area.name)).toEqual(['Roswell', 'Alpharetta', 'Woodstock']);
  });

  it.each([
    ['a blank name', { name: '  ', state: 'GA', order: 1 }],
    ['a state that is not a two-letter code', { name: 'Milton', state: 'Georgia', order: 1 }],
    ['a lowercase state', { name: 'Milton', state: 'ga', order: 1 }],
    ['a fractional order', { name: 'Milton', state: 'GA', order: 1.5 }],
    ['a negative order', { name: 'Milton', state: 'GA', order: -1 }],
  ])('rejects an area with %s', (_label, data) => {
    expect(() => parseServiceAreas([{ id: 'milton', data }])).toThrow();
  });
});

describe('area text', () => {
  const areas = parseServiceAreas([
    entry('roswell', 'Roswell', 1),
    entry('alpharetta', 'Alpharetta', 2),
    entry('milton', 'Milton', 3),
    entry('canton', 'Canton', 4),
  ]);

  it('names the first areas, then "nearby"', () => {
    expect(nearbyAreasPhrase(areas)).toBe('Roswell, Alpharetta, Milton and nearby');
    expect(nearbyAreasPhrase(areas, 1)).toBe('Roswell and nearby');
  });

  it('joins names as an English list', () => {
    expect(listNames([])).toBe('');
    expect(listNames(['Roswell'])).toBe('Roswell');
    expect(listNames(['Roswell', 'Milton'])).toBe('Roswell and Milton');
    expect(listNames(['Roswell', 'Milton', 'Canton'])).toBe('Roswell, Milton and Canton');
  });
});
