import { defineModel } from '@rm-industries/content-model';

import { serviceIcons } from '../../lib/content/services';
import { linkFields, orderField } from './shared';

/** The services, one file per service in `src/content/services/`, including the turf care rounds. */
export const servicesModel = defineModel({
  name: 'services',
  label: 'Services',
  labelSingular: 'Service',
  folder: 'src/content/services',
  extensions: ['md'],
  slug: '{{title}}',
  entryLabelField: 'title',
  sort: { fields: ['order', 'title'], default: { field: 'order', direction: 'ascending' } },
  fields: {
    title: { kind: 'string', label: 'Title', required: true },
    summary: { kind: 'string', label: 'Summary', required: true },
    ...orderField(0),
    icon: {
      kind: 'string',
      label: 'Icon',
      options: serviceIcons.map((icon) => ({ label: icon, value: icon })),
      required: true,
    },
    featured: {
      kind: 'boolean',
      label: 'Main service',
      help: 'Shown in the large card above the others.',
      default: false,
    },
    image: {
      kind: 'object',
      label: 'Photo',
      help: 'Shown in the main service card in place of the icon. Only the main service can have a photo.',
      fields: {
        src: { kind: 'asset', assetType: 'image', label: 'Image', required: true },
        alt: {
          kind: 'string',
          label: 'Description',
          help: 'One line saying what the photo shows, for people who cannot see it.',
          required: true,
        },
      },
    },
    highlights: { kind: 'list', label: 'Highlights', items: { kind: 'string', label: 'Highlight' } },
    link: { kind: 'object', label: 'Button', fields: linkFields },
    quoteService: {
      kind: 'object',
      label: 'Quote form option',
      help: 'Leave out for services the quote form does not list.',
      fields: {
        value: {
          kind: 'string',
          label: 'Value',
          help: 'Lowercase words joined by hyphens, for example turf-care.',
          required: true,
        },
        label: { kind: 'string', label: 'Label', required: true },
      },
    },
    details: { kind: 'string', label: 'Details', help: 'Shown with the rounds of a program.', multiline: true },
    rounds: {
      kind: 'list',
      label: 'Rounds',
      help: 'Only one service (the turf care program) can have rounds.',
      itemLabel: '{{fields.dates}}',
      items: {
        kind: 'object',
        label: 'Round',
        fields: {
          dates: { kind: 'string', label: 'Dates', help: 'For example: Jan 1 to Feb 10.', required: true },
          treatment: { kind: 'string', label: 'Treatment', required: true },
        },
      },
    },
  },
});
