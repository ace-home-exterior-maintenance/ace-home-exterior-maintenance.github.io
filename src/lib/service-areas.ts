import { z } from 'astro/zod';

import { text } from './content/shared';
import { byOrder } from './order';

/** A community the business serves, listed in the "Where we work" section. */
export const areaSchema = z.object({
  name: text,
  /** Two-letter US state code, for example `GA`. */
  state: z.string().regex(/^[A-Z]{2}$/u),
  /** Display position; lower numbers come first. */
  order: z.number().int().nonnegative(),
  /** True for the city the business is based in. Exactly one area sets it. */
  baseCity: z.boolean().default(false),
});

type AreaData = z.output<typeof areaSchema>;

export interface ServiceArea extends AreaData {
  id: string;
}

interface AreaEntry {
  id: string;
  data: AreaData;
}

/**
 * Flattens areas collection entries into display order (by `order`, then name)
 * and checks that exactly one of them is the base city.
 */
export const orderServiceAreas = (entries: readonly AreaEntry[]): ServiceArea[] => {
  const baseCities = entries.filter((entry) => entry.data.baseCity).length;
  if (baseCities !== 1) {
    throw new TypeError(`Service areas must have exactly one base city; found ${baseCities}.`);
  }

  return entries
    .map(({ id, data }) => ({ id, ...data }))
    .toSorted((a, b) => byOrder(a, b) || a.name.localeCompare(b.name, 'en'));
};

/** Validates the raw `areas.json` list (each item has an `id`) and orders it, for config that can't read collections. */
export const parseServiceAreas = (items: readonly { id: string }[]): ServiceArea[] =>
  orderServiceAreas(items.map(({ id, ...data }) => ({ id, data: areaSchema.parse(data) })));

/** The area with `baseCity: true`. Pass areas from `orderServiceAreas()`, which guarantees there is one. */
export const baseCityOf = (areas: readonly ServiceArea[]): ServiceArea => areas.find((area) => area.baseCity)!;

/** Joins names as an English list: `A`, `A and B`, `A, B and C`. */
const listNames = (names: readonly string[]) =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

/** The first few areas in display order, for example `Roswell, Alpharetta, Milton and nearby`. */
export const nearbyAreasPhrase = (areas: readonly ServiceArea[], count = 3) =>
  `${areas
    .slice(0, count)
    .map((area) => area.name)
    .join(', ')} and nearby`;

/** One sentence naming the base city and every other area, for example `Based in Roswell, serving Milton.` */
export const serviceAreaSummary = (areas: readonly ServiceArea[]) => {
  const base = baseCityOf(areas);
  const others = areas.filter((area) => area !== base).map((area) => area.name);
  return others.length > 0 ? `Based in ${base.name}, serving ${listNames(others)}.` : `Based in ${base.name}.`;
};
