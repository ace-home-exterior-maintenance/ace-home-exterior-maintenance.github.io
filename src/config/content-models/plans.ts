import { defineModel } from '@rm-industries/content-model';

import { orderField } from './shared';

/** The mowing plan cards, one file per plan in `src/content/plans/`. */
export const plansModel = defineModel({
  name: 'plans',
  label: 'Mowing plans',
  labelSingular: 'Mowing plan',
  folder: 'src/content/plans',
  extensions: ['md'],
  slug: '{{name}}',
  entryLabelField: 'name',
  sort: { fields: ['order', 'name'], default: { field: 'order', direction: 'ascending' } },
  fields: {
    name: { kind: 'string', label: 'Name', required: true },
    badge: { kind: 'string', label: 'Badge', help: 'Optional; a plan with a badge is shown as the featured plan.' },
    visitsSummary: {
      kind: 'string',
      label: 'Visits summary',
      help: 'For example: About 40 visits a year.',
      required: true,
    },
    inclusions: { kind: 'list', label: 'What’s included', items: { kind: 'string', label: 'Item' }, required: true },
    service: {
      kind: 'string',
      label: 'Quote form value',
      help: 'Lowercase words joined by hyphens, for example weekly-mowing. Links to the quote form preselect it.',
      required: true,
    },
    ...orderField(1),
  },
});
