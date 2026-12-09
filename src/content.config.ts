import { file } from 'astro/loaders';
import { z } from 'astro/zod';
import { defineCollection } from 'astro:content';

/** A community the business serves, listed in the "Where we work" section. */
export const areaSchema = z.object({
  name: z.string().trim().min(1),
  /** Two-letter US state code, for example `GA`. */
  state: z.string().regex(/^[A-Z]{2}$/u),
  /** Display position; lower numbers come first. */
  order: z.number().int().nonnegative(),
  /** True for the city the business is based in. Exactly one area sets it. */
  baseCity: z.boolean().default(false),
});

const areas = defineCollection({
  loader: file('src/content/areas.json'),
  schema: areaSchema,
});

export const collections = { areas };
