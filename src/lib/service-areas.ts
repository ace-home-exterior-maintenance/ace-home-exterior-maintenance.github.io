import type { z } from 'astro/zod';

import type { areaSchema } from '../content.config';
import { byOrder } from './order';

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
