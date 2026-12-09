import { z } from 'astro/zod';

const text = z.string().trim().min(1);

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
  highlights: z.array(text).min(1).optional(),
  link: linkSchema.optional(),
  /**
   * The option this service selects in the quote form. `value` is the form value,
   * also used to pre-select it from a link. Leave it out for services the form does
   * not list.
   */
  quoteService: z
    .object({
      value: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u, 'Use a lowercase slug, for example turf-care.'),
      label: text,
    })
    .optional(),
  /** Extra detail shown with the rounds of a program. */
  details: text.optional(),
  /** Scheduled treatment rounds of a program, in calendar order. */
  rounds: z.array(roundSchema).min(1).optional(),
});
