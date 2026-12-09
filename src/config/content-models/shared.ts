import { defineFields } from '@rm-industries/content-model';

/** The `order` field shared by every ordered folder collection. */
export const orderField = (min: number) =>
  defineFields([
    [
      'order',
      {
        kind: 'number',
        label: 'Order',
        help: 'Position on the page; lower numbers come first.',
        integer: true,
        min,
        required: true,
      },
    ],
  ]);

/** A link's visible label and its target, for example `/#plans`. */
export const linkFields = defineFields([
  ['label', { kind: 'string', label: 'Label', required: true }],
  ['href', { kind: 'string', label: 'Link', help: 'A page path such as /#plans.', required: true }],
]);
