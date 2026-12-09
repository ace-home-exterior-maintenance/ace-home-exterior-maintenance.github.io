import { byOrder } from './order';

interface QuoteServiceOption {
  value: string;
  label: string;
}

interface PlanLike {
  name: string;
  service: string;
  order: number;
}

interface ServiceLike {
  order: number;
  quoteService?: QuoteServiceOption | undefined;
}

/**
 * The quote form's service options, from the same values the plans and services content use:
 * plans first ("Weekly mowing"), then services with a `quoteService`, then "Something else".
 */
export const quoteServiceOptions = (plans: readonly PlanLike[], services: readonly ServiceLike[]) => {
  const options: QuoteServiceOption[] = [
    ...plans.toSorted(byOrder).map((plan) => ({ value: plan.service, label: `${plan.name} mowing` })),
    ...services.toSorted(byOrder).flatMap((service) => (service.quoteService ? [{ ...service.quoteService }] : [])),
    { value: 'something-else', label: 'Something else' },
  ];
  const values = options.map((option) => option.value);
  const duplicate = values.find((value, index) => values.indexOf(value) !== index);
  if (duplicate) throw new Error(`Quote service value "${duplicate}" is used more than once.`);
  return options;
};

export interface QuoteField {
  /** The control's `name`, and the key in a `QuoteRequest`. */
  name: string;
  /** The visible label. */
  label: string;
  /** The label in the emailed request, when it differs from `label`. */
  mailLabel?: string;
  control: 'input' | 'select' | 'textarea';
  /** The input `type`; text when left out. */
  type?: 'email' | 'tel';
  autocomplete?: string;
  required: boolean;
  /** A regular expression the whole value must match. */
  pattern?: string;
  /** The message shown when the value is invalid. Fields with one are checked on submit. */
  error?: string;
}

const nonBlank = '.*\\S.*';

/**
 * Every quote form field, in form order. The form markup, the `QuoteRequest` shape, the
 * value collection and the email body all come from this list.
 */
export const quoteFields = [
  {
    name: 'name',
    label: 'Name',
    control: 'input',
    autocomplete: 'name',
    required: true,
    pattern: nonBlank,
    error: 'Enter your name.',
  },
  {
    name: 'phone',
    label: 'Phone',
    control: 'input',
    type: 'tel',
    autocomplete: 'tel',
    required: true,
    pattern: '\\D*(\\d\\D*){10,}',
    error: 'Enter a phone number we can call.',
  },
  {
    name: 'email',
    label: 'Email (optional)',
    mailLabel: 'Email',
    control: 'input',
    type: 'email',
    autocomplete: 'email',
    required: false,
    error: 'Enter a valid email address, or leave it blank.',
  },
  {
    name: 'address',
    label: 'Street address',
    control: 'input',
    autocomplete: 'street-address',
    required: true,
    pattern: nonBlank,
    error: 'Enter the property’s street address.',
  },
  { name: 'service', label: 'Service', control: 'select', required: false },
  { name: 'message', label: 'Anything we should know', mailLabel: 'Message', control: 'textarea', required: false },
] as const satisfies readonly QuoteField[];

/** A filled-in request, keyed by field name. `service` holds the chosen option's visible label. */
export type QuoteRequest = Record<(typeof quoteFields)[number]['name'], string>;

/** Builds a request by reading every field's value with `read`, trimmed. */
export const collectQuoteRequest = (read: (field: QuoteField) => string) =>
  Object.fromEntries(quoteFields.map((field) => [field.name, read(field).trim()])) as QuoteRequest;

/** A `mailto:` link to the business with the request as the subject and body (CRLF line breaks). */
export const buildQuoteMailto = (to: string, request: QuoteRequest) => {
  const body = quoteFields
    .map((field) => `${'mailLabel' in field ? field.mailLabel : field.label}: ${request[field.name]}`)
    .join('\n')
    .replace(/\r?\n/gu, '\r\n');
  const subject = `Proposal request: ${request.service}`;
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};
