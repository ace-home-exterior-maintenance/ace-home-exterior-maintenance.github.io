import { getCollection, getEntry } from 'astro:content';

import { defineBusiness } from '../lib/content/business';
import { parsePlans, parseProcessSteps } from '../lib/content/plans';
import { parseSection, type SectionName } from '../lib/content/sections';
import { parseServices } from '../lib/content/services';
import { parseServiceAreas } from '../lib/service-areas';

// Collections are read here and re-checked as a whole, so duplicate orders, a second rounds
// service, blank text or an unknown base city fail the build. The content loader only checks
// that each entry's fields are present and of the right kind.

/** The areas collection in display order, for the areas section and structured data (`areaServed`). */
export const getServiceAreas = async () => parseServiceAreas(await getCollection('areas'));

/** The business details, with call links, area phrases and the filled page title and description. */
export const getBusiness = async () => {
  const entry = await getEntry('business', 'business');
  if (!entry) throw new Error('Missing content: src/content/business.md.');
  return defineBusiness(entry.data, await getServiceAreas());
};

/** One landing-page section's copy, from `src/content/sections/<name>.md`. */
export const getSection = async <Name extends SectionName>(name: Name) => {
  const entry = await getEntry('sections', name);
  if (!entry) throw new Error(`Missing content: src/content/sections/${name}.md.`);
  return parseSection(name, entry.data);
};

export const getServices = async () => parseServices((await getCollection('services')).map(({ data }) => data));

export const getPlans = async () => parsePlans((await getCollection('plans')).map(({ id, data }) => ({ id, ...data })));

export const getProcessSteps = async () =>
  parseProcessSteps((await getCollection('process-steps')).map(({ data }) => data));
