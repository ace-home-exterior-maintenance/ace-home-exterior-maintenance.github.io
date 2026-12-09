import { file } from 'astro/loaders';
import { defineCollection } from 'astro:content';

import { planSchema, processStepSchema } from './lib/content/plans';

const plans = defineCollection({
  loader: file('src/content/plans.json'),
  schema: planSchema,
});

const processSteps = defineCollection({
  loader: file('src/content/process-steps.json'),
  schema: processStepSchema,
});

export const collections = { plans, processSteps };
