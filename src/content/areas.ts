import { getCollection } from 'astro:content';

import { orderServiceAreas, type ServiceArea } from '../lib/service-areas';

/** The areas collection in display order, for the areas section and structured data (`areaServed`). */
export const getServiceAreas = async (): Promise<ServiceArea[]> => orderServiceAreas(await getCollection('areas'));
