import { defineModel } from '@rm-industries/content-model';

import { orderField } from './shared';

/** The communities served, one file per area in `src/content/areas/`. */
export const areasModel = defineModel({
  name: 'areas',
  label: 'Service areas',
  labelSingular: 'Service area',
  folder: 'src/content/areas',
  extensions: ['md'],
  slug: '{{name}}',
  entryLabelField: 'name',
  sort: { fields: ['order', 'name'], default: { field: 'order', direction: 'ascending' } },
  fields: {
    name: { kind: 'string', label: 'City', required: true },
    state: { kind: 'string', label: 'State', help: 'Two-letter code, for example GA.', required: true },
    ...orderField(0),
  },
});
