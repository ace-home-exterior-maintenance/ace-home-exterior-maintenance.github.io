import { z } from 'astro/zod';

import { listNames, nearbyAreasPhrase, type ServiceArea } from '../service-areas';
import { slug, text } from './shared';
import { fillTemplate } from './template';

/** The phone number's digits only, for example `7707159157`. */
const phoneDigits = (phone: string) => phone.replace(/\D/gu, '');

/** The `business` entry: who the business is and how to reach it. */
const businessSchema = z.object({
  name: text,
  /** Displayed phone number, for example `770-715-9157`. */
  phone: text.refine((phone) => phoneDigits(phone).length === 10, 'The phone number needs 10 digits.'),
  email: text.regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/u, 'Use an email address.'),
  /** The id (file name) of the area the business is based in. */
  baseCity: slug,
  /** Home page title; may use the placeholders below. */
  title: text,
  /** Home page description; may use the placeholders below. */
  description: text,
});

/**
 * Checks the business entry against the areas and derives everything the page shows from it:
 * call links, the base city and region, area phrases, and the filled title and description.
 * `placeholders` are the values section copy can name, for example `{phone}` or `{baseCity}`.
 */
export const defineBusiness = (data: unknown, areas: readonly ServiceArea[]) => {
  const business = businessSchema.parse(data);
  const base = areas.find((area) => area.id === business.baseCity);
  if (!base) throw new TypeError(`The business's base city "${business.baseCity}" is not one of the areas.`);

  const digits = phoneDigits(business.phone);
  const placeholders = Object.freeze({
    name: business.name,
    phone: business.phone,
    email: business.email,
    baseCity: base.name,
    region: base.state,
    nearbyAreas: nearbyAreasPhrase(areas),
    otherAreas: listNames(areas.filter((area) => area !== base).map((area) => area.name)),
  });

  return Object.freeze({
    ...placeholders,
    phoneHref: `tel:${digits}`,
    /** The phone number in international form, for structured data. */
    phoneInternational: `+1-${digits.replace(/^(\d{3})(\d{3})/u, '$1-$2-')}`,
    title: fillTemplate(business.title, placeholders),
    description: fillTemplate(business.description, placeholders),
    placeholders,
  });
};
