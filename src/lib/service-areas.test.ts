import { describe, expect, it } from 'vitest';

import areasContent from '../content/areas.json';
import {
  baseCityOf,
  nearbyAreasPhrase,
  orderServiceAreas,
  parseServiceAreas,
  serviceAreaSummary,
} from './service-areas';

describe('areas content', () => {
  it('lists the served communities in order, with Roswell as the base city', () => {
    const areas = parseServiceAreas(areasContent);

    expect(areas.map((area) => area.name)).toEqual([
      'Roswell',
      'Alpharetta',
      'Milton',
      'Sandy Springs',
      'Johns Creek',
      'Canton',
      'Woodstock',
    ]);
    expect(areas.filter((area) => area.baseCity).map((area) => area.name)).toEqual(['Roswell']);
  });
});

const entry = (id: string, name: string, order: number, baseCity = false) => ({
  id,
  data: { name, state: 'GA', order, baseCity },
});

describe('orderServiceAreas', () => {
  it('returns the areas sorted by their order field', () => {
    const areas = orderServiceAreas([
      entry('canton', 'Canton', 3),
      entry('roswell', 'Roswell', 1, true),
      entry('milton', 'Milton', 2),
    ]);

    expect(areas.map((area) => area.name)).toEqual(['Roswell', 'Milton', 'Canton']);
    expect(areas[0]).toEqual({ id: 'roswell', name: 'Roswell', state: 'GA', order: 1, baseCity: true });
  });

  it('breaks order ties by name so the result is stable', () => {
    const areas = orderServiceAreas([
      entry('woodstock', 'Woodstock', 2),
      entry('roswell', 'Roswell', 1, true),
      entry('alpharetta', 'Alpharetta', 2),
    ]);

    expect(areas.map((area) => area.name)).toEqual(['Roswell', 'Alpharetta', 'Woodstock']);
  });

  it('rejects a list with no base city', () => {
    expect(() => orderServiceAreas([entry('milton', 'Milton', 1)])).toThrow(/exactly one base city/u);
  });

  it('rejects a list with more than one base city', () => {
    expect(() => orderServiceAreas([entry('roswell', 'Roswell', 1, true), entry('milton', 'Milton', 2, true)])).toThrow(
      /exactly one base city/u,
    );
  });
});

describe('area text', () => {
  const areas = orderServiceAreas([
    entry('roswell', 'Roswell', 1, true),
    entry('alpharetta', 'Alpharetta', 2),
    entry('milton', 'Milton', 3),
    entry('canton', 'Canton', 4),
  ]);

  it('finds the base city', () => {
    expect(baseCityOf(areas).name).toBe('Roswell');
  });

  it('names the first areas, then "nearby"', () => {
    expect(nearbyAreasPhrase(areas)).toBe('Roswell, Alpharetta, Milton and nearby');
    expect(nearbyAreasPhrase(areas, 1)).toBe('Roswell and nearby');
  });

  it('summarizes the base city and every other area', () => {
    expect(serviceAreaSummary(areas)).toBe('Based in Roswell, serving Alpharetta, Milton and Canton.');
    expect(serviceAreaSummary(areas.slice(0, 2))).toBe('Based in Roswell, serving Alpharetta.');
    expect(serviceAreaSummary(areas.slice(0, 1))).toBe('Based in Roswell.');
  });

  it('rejects raw areas that do not match the schema', () => {
    expect(() => parseServiceAreas([{ id: 'nowhere' }])).toThrow();
  });
});
