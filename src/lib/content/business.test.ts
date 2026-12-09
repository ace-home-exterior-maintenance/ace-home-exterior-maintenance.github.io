import { describe, expect, it } from 'vitest';

import { parseServiceAreas } from '../service-areas';
import { defineBusiness } from './business';

const areas = parseServiceAreas(
  [
    ['roswell', 'Roswell'],
    ['alpharetta', 'Alpharetta'],
    ['milton', 'Milton'],
    ['canton', 'Canton'],
  ].map(([id, name], index) => ({ id: id!, data: { name, state: 'GA', order: index + 1 } })),
);

const business = {
  name: 'Example Lawn Co',
  phone: '770-555-0100',
  email: 'hello@example.com',
  baseCity: 'roswell',
  title: '{name} | Lawn Care in {baseCity}, {region}',
  description: 'Lawn care in {nearbyAreas}.',
};

describe('business details', () => {
  it('derives the call links from the displayed phone number', () => {
    const details = defineBusiness(business, areas);

    expect(details.phone).toBe('770-555-0100');
    expect(details.phoneHref).toBe('tel:7705550100');
    expect(details.phoneInternational).toBe('+1-770-555-0100');
    expect(Object.isFrozen(details)).toBe(true);
  });

  it('takes the base city and region from the referenced area', () => {
    const details = defineBusiness({ ...business, baseCity: 'milton' }, areas);

    expect(details.baseCity).toBe('Milton');
    expect(details.region).toBe('GA');
    expect(details.otherAreas).toBe('Roswell, Alpharetta and Canton');
    expect(details.nearbyAreas).toBe('Roswell, Alpharetta, Milton and nearby');
  });

  it('fills the page title and description from the business and areas', () => {
    const details = defineBusiness(business, areas);

    expect(details.title).toBe('Example Lawn Co | Lawn Care in Roswell, GA');
    expect(details.description).toBe('Lawn care in Roswell, Alpharetta, Milton and nearby.');
  });

  it('offers its values as placeholders for section copy', () => {
    expect(defineBusiness(business, areas).placeholders).toEqual({
      name: 'Example Lawn Co',
      phone: '770-555-0100',
      email: 'hello@example.com',
      baseCity: 'Roswell',
      region: 'GA',
      nearbyAreas: 'Roswell, Alpharetta, Milton and nearby',
      otherAreas: 'Alpharetta, Milton and Canton',
    });
  });

  it('rejects a base city that is not one of the areas', () => {
    expect(() => defineBusiness({ ...business, baseCity: 'atlanta' }, areas)).toThrow(/base city "atlanta"/u);
  });

  it.each([
    ['a blank name', { name: ' ' }],
    ['a phone number without 10 digits', { phone: '555-0100' }],
    ['an email that is not an address', { email: 'not-an-email' }],
    ['a missing base city', { baseCity: undefined }],
    ['a title with an unknown placeholder', { title: '{unknown}' }],
  ])('rejects business details with %s', (_label, override) => {
    expect(() => defineBusiness({ ...business, ...override }, areas)).toThrow();
  });
});
