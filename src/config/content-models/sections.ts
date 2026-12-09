import { defineFields, defineModel } from '@rm-industries/content-model';

import { linkFields } from './shared';

const copy = (label: string, help?: string) =>
  ({ kind: 'string', label, required: true, ...(help ? { help } : {}) }) as const;

const eyebrow = copy('Eyebrow', 'The short line above the heading.');
const heading = copy('Heading');
const quoteField = (label: string, withError = false) => ({
  kind: 'object' as const,
  label,
  required: true,
  fields: defineFields([
    ['label', copy('Label')],
    ['hint', copy('Hint', 'Help shown under the field.')],
    ...(withError ? ([['error', copy('Error message')]] as const) : []),
  ]),
});

const file = (name: string, label: string) => ({ name, label, path: `src/content/sections/${name}.md` });

/**
 * The copy of each landing-page section, one named file per section in `src/content/sections/`.
 * Copy may use the business placeholders {name}, {phone}, {email}, {baseCity}, {region},
 * {nearbyAreas} and {otherAreas}.
 */
export const sectionsModel = defineModel({
  name: 'sections',
  label: 'Page sections',
  storage: 'file',
  files: [
    {
      ...file('header', 'Header'),
      fields: {
        navigation: {
          kind: 'list',
          label: 'Navigation links',
          itemLabel: '{{fields.label}}',
          items: { kind: 'object', label: 'Link', fields: linkFields },
          required: true,
        },
        primaryNavigationLabel: copy('Navigation name', 'Read by screen readers on larger screens.'),
        mobileNavigationLabel: copy('Phone navigation name', 'Read by screen readers on phones.'),
        menuLabel: copy('Menu button label', 'Read by screen readers on phones.'),
        skipLinkLabel: copy('Skip link', 'Shown to keyboard users before the header; jumps to the page content.'),
      },
    },
    {
      ...file('hero', 'Hero'),
      fields: {
        heading,
        intro: copy('Intro'),
        action: { kind: 'object', label: 'Button', fields: linkFields, required: true },
        callLabel: copy('Call link', 'Use {phone} for the phone number.'),
        promises: { kind: 'list', label: 'Promises', items: { kind: 'string', label: 'Promise' }, required: true },
      },
    },
    {
      ...file('services', 'Services'),
      fields: {
        eyebrow,
        heading,
        featuredEyebrow: copy('Main service eyebrow'),
        showRoundsLabel: copy('Show rounds button', 'Use {count} for the number of rounds.'),
        hideRoundsLabel: copy('Hide rounds button', 'Use {count} for the number of rounds.'),
      },
    },
    {
      ...file('plans', 'Mowing plans'),
      fields: {
        eyebrow,
        heading,
        pricingNote: copy('Pricing note', 'Shown after each plan’s visits summary.'),
        actionLabel: copy('Plan button', 'Use {plan} for the plan name, in lowercase.'),
        stepsLabel: copy('Steps list name', 'Read by screen readers.'),
      },
    },
    { ...file('areas', 'Service areas'), fields: { heading, intro: copy('Intro') } },
    {
      ...file('quote', 'Quote form'),
      fields: {
        eyebrow,
        heading,
        intro: copy('Intro'),
        contactPrompt: copy('Call or email prompt'),
        formLabel: copy('Form name', 'Read by screen readers.'),
        fields: {
          kind: 'object',
          label: 'Form fields',
          required: true,
          fields: {
            name: quoteField('Name', true),
            phone: quoteField('Phone', true),
            email: quoteField('Email', true),
            address: quoteField('Street address', true),
            service: quoteField('Service'),
            message: quoteField('Message'),
          },
        },
        planOptionLabel: copy('Plan option', 'Use {plan} for the plan name.'),
        otherOptionLabel: copy('Last service option'),
        submitLabel: copy('Submit button'),
        fallbackMessage: copy('Not sent yet message', 'Use {phone} for the phone link.'),
        fallbackRetryPrompt: copy('Retry prompt', 'Use {retryLink} for the retry link.'),
        fallbackRetryLabel: copy('Retry link'),
      },
    },
    {
      ...file('footer', 'Footer'),
      fields: {
        areasSummary: copy('Areas summary'),
        copyright: copy('Copyright', 'Use {year} for the current year.'),
      },
    },
    {
      ...file('not-found', 'Page not found (404)'),
      fields: {
        title: copy('Page title', 'Shown in the browser tab.'),
        description: copy('Page description', 'For search engines.'),
        eyebrow,
        heading,
        intro: copy('Intro'),
        action: { kind: 'object', label: 'Button', fields: linkFields, required: true },
        callLabel: copy('Call link', 'Use {phone} for the phone number.'),
      },
    },
  ],
});
