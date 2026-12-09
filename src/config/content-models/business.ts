import { defineModel } from '@rm-industries/content-model';

const placeholderHelp = 'May use {name}, {baseCity}, {region} and {nearbyAreas}.';

/** The business details, one file: `src/content/business.md`. */
export const businessModel = defineModel({
  name: 'business',
  label: 'Business',
  storage: 'file',
  file: { name: 'business', path: 'src/content/business.md', label: 'Business details' },
  fields: {
    name: { kind: 'string', label: 'Business name', required: true },
    phone: { kind: 'string', label: 'Phone', help: 'Shown as written, for example 770-715-9157.', required: true },
    email: { kind: 'string', label: 'Email', required: true },
    baseCity: {
      kind: 'reference',
      label: 'Base city',
      help: 'The service area the business is based in.',
      collection: 'areas',
      displayFields: ['name'],
      required: true,
    },
    title: { kind: 'string', label: 'Home page title', help: placeholderHelp, required: true },
    description: {
      kind: 'string',
      label: 'Home page description',
      help: placeholderHelp,
      multiline: true,
      required: true,
    },
  },
});
