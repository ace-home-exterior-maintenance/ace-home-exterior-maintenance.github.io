import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';

import { serviceSchema } from './lib/content/services';

const services = defineCollection({
  loader: glob({ base: './src/content/services', pattern: '*.yaml' }),
  schema: serviceSchema,
});

export const collections = { services };
