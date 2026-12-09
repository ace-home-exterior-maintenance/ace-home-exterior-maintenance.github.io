import { defineModel } from '@rm-industries/content-model';

import { orderField } from './shared';

/** The "How it works" steps under the plans, one file per step in `src/content/process-steps/`. */
export const processStepsModel = defineModel({
  name: 'process-steps',
  label: 'How it works steps',
  labelSingular: 'Step',
  folder: 'src/content/process-steps',
  extensions: ['md'],
  slug: '{{title}}',
  entryLabelField: 'title',
  sort: { fields: ['order', 'title'], default: { field: 'order', direction: 'ascending' } },
  fields: {
    title: { kind: 'string', label: 'Title', required: true },
    description: { kind: 'string', label: 'Description', required: true },
    ...orderField(1),
  },
});
