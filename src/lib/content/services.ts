import type { ImageMetadata } from 'astro';
import { z } from 'astro/zod';

import { byOrder } from '../order';
import { isUnique, slug, text } from './shared';

/** Icons the services section knows how to draw. */
export const serviceIcons = [
  'mowing',
  'turf',
  'pressure-washing',
  'mulch',
  'leaf-removal',
  'window-cleaning',
  'debris-cleanup',
] as const;

const linkSchema = z.object({ label: text, href: text });

/**
 * A photo from Astro's image pipeline. The content loader has already checked and imported the
 * file, so this only confirms the metadata `<Picture>` needs is there and passes it on unchanged.
 */
const imageMetadataSchema = z.custom<ImageMetadata>(
  (value) =>
    z
      .looseObject({
        src: z.string(),
        width: z.number().int().positive(),
        height: z.number().int().positive(),
        format: z.string(),
      })
      .safeParse(value).success,
  'expected an image imported by the content loader',
);

const roundSchema = z.object({
  /** Application window, for example `Jan 1 to Feb 10`. */
  dates: text,
  treatment: text,
});

/** One entry in the `services` content collection. */
export const serviceSchema = z.object({
  title: text,
  summary: text,
  /** Position in the services section, lowest first. */
  order: z.number().int(),
  icon: z.enum(serviceIcons),
  /** The main service, shown in the large card above the others. */
  featured: z.boolean().default(false),
  /** A photo for the main service card, shown in place of the icon. `alt` describes it. */
  image: z.object({ src: imageMetadataSchema, alt: text }).optional(),
  highlights: z.array(text).min(1).optional(),
  link: linkSchema.optional(),
  /**
   * The option this service selects in the quote form. `value` is the form value,
   * also used to pre-select it from a link. Leave it out for services the form does
   * not list.
   */
  quoteService: z.object({ value: slug, label: text }).optional(),
  /** Extra detail shown with the rounds of a program. */
  details: text.optional(),
  /** Scheduled treatment rounds of a program, in calendar order. */
  rounds: z.array(roundSchema).min(1).optional(),
});

const serviceListSchema = z
  .array(serviceSchema)
  .refine((services) => isUnique(services.map((service) => service.order)), 'each service needs a unique order')
  .refine(
    (services) => isUnique(services.flatMap((service) => service.quoteService?.value ?? [])),
    'each service needs a unique quote value',
  )
  .refine(
    (services) => services.filter((service) => service.rounds).length <= 1,
    'only one service can have rounds (the turf care program)',
  )
  .refine(
    (services) => services.every((service) => !service.image || service.featured),
    'only the main service can have a photo',
  );

/**
 * Validate every service together (unique orders and quote values, at most one program with
 * rounds, photos only on the main service) and sort them for display. The content loader only
 * checks entries one at a time, so the sections call this at build time.
 */
export const parseServices = (entries: unknown) => serviceListSchema.parse(entries).toSorted(byOrder);
