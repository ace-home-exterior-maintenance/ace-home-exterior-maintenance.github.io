import { z } from 'astro/zod';

import { text } from './content/shared';
import { byOrder } from './order';

/** A community the business serves, listed in the "Where we work" section. */
const areaSchema = z.object({
  name: text,
  /** Two-letter US state code, for example `GA`. */
  state: z.string().regex(/^[A-Z]{2}$/u),
  /** Display position; lower numbers come first. */
  order: z.number().int().nonnegative(),
});

type AreaData = z.output<typeof areaSchema>;

export interface ServiceArea extends AreaData {
  /** The entry's file name, for example `roswell`; the business's `baseCity` names one. */
  id: string;
}

/**
 * Checks every areas collection entry and flattens them into display order (by `order`, then
 * name). The content loader checks fields one entry at a time; this adds the stricter checks.
 */
export const parseServiceAreas = (entries: readonly { id: string; data: unknown }[]): ServiceArea[] =>
  entries
    .map(({ id, data }) => ({ id, ...areaSchema.parse(data) }))
    .toSorted((a, b) => byOrder(a, b) || a.name.localeCompare(b.name, 'en'));

/** Joins names as an English list: `A`, `A and B`, `A, B and C`. */
export const listNames = (names: readonly string[]) =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

/** The first few areas in display order, for example `Roswell, Alpharetta, Milton and nearby`. */
export const nearbyAreasPhrase = (areas: readonly ServiceArea[], count = 3) =>
  `${areas
    .slice(0, count)
    .map((area) => area.name)
    .join(', ')} and nearby`;
