import { file, glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';

import { planSchema, processStepSchema } from './lib/content/plans';
import { serviceSchema } from './lib/content/services';
import { areaSchema } from './lib/service-areas';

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
