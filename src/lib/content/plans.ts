import { z } from 'astro/zod';

const text = z.string().trim().min(1);

/** One mowing plan card. `service` is the quote form's service value for this plan. */
export const planSchema = z.object({
  id: text,
  name: text,
  badge: text.optional(),
  visitsSummary: text,
  inclusions: z.array(text).min(1),
  service: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u, 'service must be a lowercase slug'),
  order: z.number().int().positive(),
});

/** One step of the "what happens next" process under the plans. */
export const processStepSchema = z.object({
  id: text,
  order: z.number().int().positive(),
  title: text,
  description: text,
});

const isUnique = (values: unknown[]) => new Set(values).size === values.length;

const planListSchema = z
  .array(planSchema)
  .refine((plans) => isUnique(plans.map((plan) => plan.order)), 'each plan needs a unique order')
  .refine((plans) => isUnique(plans.map((plan) => plan.service)), 'each plan needs a unique service');

const processStepListSchema = z
  .array(processStepSchema)
  .refine((steps) => isUnique(steps.map((step) => step.order)), 'each step needs a unique order');

const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order;

/**
 * Validate every plan together (unique orders and service values) and sort them for display.
 * The content loader only checks entries one at a time, so the section calls this at build time.
 */
export const parsePlans = (entries: unknown) => planListSchema.parse(entries).toSorted(byOrder);

/** Validate every process step together (unique orders) and sort them for display. */
export const parseProcessSteps = (entries: unknown) => processStepListSchema.parse(entries).toSorted(byOrder);

/**
 * Link from a plan (or service) button to the quote form with its service pre-selected.
 * Format: `/?service=<value>#quote`. Pass the result through `resolveSiteHref()`.
 */
export const planQuoteHref = (service: string) => `/?service=${encodeURIComponent(service)}#quote`;
