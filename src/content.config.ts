import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { defineCollection } from 'astro:content';

import { planSchema, processStepSchema } from './lib/content/plans';
import { serviceSchema } from './lib/content/services';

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

const plans = defineCollection({
  loader: file('src/content/plans.json'),
  schema: planSchema,
});

const processSteps = defineCollection({
  loader: file('src/content/process-steps.json'),
  schema: processStepSchema,
});

const services = defineCollection({
  loader: glob({ base: './src/content/services', pattern: '*.yaml' }),
  schema: serviceSchema,
});

export const collections = { areas, plans, processSteps, services };
