import { defineModels } from '@rm-industries/content-model';

import { areasModel } from './areas';
import { businessModel } from './business';
import { plansModel } from './plans';
import { processStepsModel } from './process-steps';
import { sectionsModel } from './sections';
import { servicesModel } from './services';

/** Every content collection. Astro's collections (and the CMS) are generated from these models. */
export const contentModels = defineModels([
  businessModel,
  sectionsModel,
  servicesModel,
  plansModel,
  processStepsModel,
  areasModel,
]);
