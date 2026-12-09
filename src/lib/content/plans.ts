import { z } from 'astro/zod';

import { byOrder } from '../order';
import { isUnique, slug, text } from './shared';

/**
 * One mowing plan card. `id` is the entry's file name, used in the card's heading id. `service`
 * is the quote form's service value for this plan.
 */
const planSchema = z.object({
  id: text,
  name: text,
  badge: text.optional(),
  visitsSummary: text,
  inclusions: z.array(text).min(1),
  service: slug,
  order: z.number().int().positive(),
});

/** One step of the "what happens next" process under the plans. */
const processStepSchema = z.object({
  order: z.number().int().positive(),
  title: text,
  description: text,
});

const planListSchema = z
  .array(planSchema)
  .refine((plans) => isUnique(plans.map((plan) => plan.order)), 'each plan needs a unique order')
  .refine((plans) => isUnique(plans.map((plan) => plan.service)), 'each plan needs a unique service');

const processStepListSchema = z
  .array(processStepSchema)
  .refine((steps) => isUnique(steps.map((step) => step.order)), 'each step needs a unique order');

/**
 * Validate every plan together (unique orders and service values) and sort them for display.
 * The content loader only checks entries one at a time, so the section calls this at build time.
 */
export const parsePlans = (entries: unknown) => planListSchema.parse(entries).toSorted(byOrder);

/** Validate every process step together (unique orders) and sort them for display. */
export const parseProcessSteps = (entries: unknown) => processStepListSchema.parse(entries).toSorted(byOrder);

/**
 * Link to the quote form with a service pre-selected, from a plan's `service` or a service's
 * `quoteService.value`. Format: `/?service=<value>#quote`. Pass the result through `resolveSiteHref()`.
 */
export const quoteHrefFor = (service: string) => `/?service=${encodeURIComponent(service)}#quote`;
