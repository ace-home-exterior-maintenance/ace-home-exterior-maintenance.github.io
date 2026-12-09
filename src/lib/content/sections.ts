import { z } from 'astro/zod';

import { text } from './shared';

const link = z.object({ label: text, href: text });
const quoteField = z.object({ label: text, hint: text });
const checkedQuoteField = quoteField.extend({ error: text });

/**
 * The copy of each landing-page section, one entry per file in `src/content/sections/`. Copy may
 * name business placeholders such as `{phone}`, `{baseCity}` or `{nearbyAreas}`; fields that
 * describe a repeated item name its own, such as `{count}` or `{plan}`.
 */
const sectionSchemas = {
  header: z.object({
    navigation: z.array(link).min(1),
    primaryNavigationLabel: text,
    mobileNavigationLabel: text,
    menuLabel: text,
    skipLinkLabel: text,
  }),
  hero: z.object({
    heading: text,
    intro: text,
    action: link,
    callLabel: text,
    promises: z.array(text).min(1),
  }),
  services: z.object({
    eyebrow: text,
    heading: text,
    featuredEyebrow: text,
    showRoundsLabel: text,
    hideRoundsLabel: text,
  }),
  plans: z.object({ eyebrow: text, heading: text, pricingNote: text, actionLabel: text, stepsLabel: text }),
  areas: z.object({ heading: text, intro: text }),
  quote: z.object({
    eyebrow: text,
    heading: text,
    intro: text,
    contactPrompt: text,
    formLabel: text,
    fields: z.object({
      name: checkedQuoteField,
      phone: checkedQuoteField,
      email: checkedQuoteField,
      address: checkedQuoteField,
      service: quoteField,
      message: quoteField,
    }),
    planOptionLabel: text,
    otherOptionLabel: text,
    submitLabel: text,
    fallbackMessage: text,
    // The retry link sits inside the sentence, so editors control its punctuation.
    fallbackRetryPrompt: text.refine((value) => value.includes('{retryLink}'), 'Use {retryLink} for the retry link.'),
    fallbackRetryLabel: text,
  }),
  footer: z.object({ areasSummary: text, copyright: text }),
  'not-found': z.object({
    title: text,
    description: text,
    eyebrow: text,
    heading: text,
    intro: text,
    action: link,
    callLabel: text,
  }),
};

export type SectionName = keyof typeof sectionSchemas;
export type SectionCopy<Name extends SectionName> = z.output<(typeof sectionSchemas)[Name]>;

/**
 * The sections in page order, then the missing-page copy; each has one file in
 * `src/content/sections/`.
 */
export const sectionNames = Object.keys(sectionSchemas) as SectionName[];

/**
 * Checks one section's copy (trimmed, no blank text) at build time. The content loader only
 * checks that fields are present.
 */
export const parseSection = <Name extends SectionName>(name: Name, data: unknown): SectionCopy<Name> =>
  sectionSchemas[name].parse(data) as SectionCopy<Name>;
