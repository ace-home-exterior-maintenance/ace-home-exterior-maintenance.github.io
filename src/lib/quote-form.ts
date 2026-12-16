import { fillTemplate } from './content/template';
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

interface QuoteOptionLabels {
  /** A plan's option label, with `{plan}` for the plan name, for example `{plan} mowing`. */
  planOption: string;
  /** The last, catch-all option, for example `Something else`. */
  otherOption: string;
}

/**
 * The quote form's service options, from the same values the plans and services content use:
 * plans first ("Weekly mowing"), then services with a `quoteService`, then the catch-all option.
 */
export const quoteServiceOptions = (
  plans: readonly PlanLike[],
  services: readonly ServiceLike[],
  labels: QuoteOptionLabels,
) => {
  const options: QuoteServiceOption[] = [
    ...plans
      .toSorted(byOrder)
      .map((plan) => ({ value: plan.service, label: fillTemplate(labels.planOption, { plan: plan.name }) })),
    ...services.toSorted(byOrder).flatMap((service) => (service.quoteService ? [{ ...service.quoteService }] : [])),
    { value: 'something-else', label: labels.otherOption },
  ];
  const values = options.map((option) => option.value);
  const duplicate = values.find((value, index) => values.indexOf(value) !== index);
  if (duplicate) throw new Error(`Quote service value "${duplicate}" is used more than once.`);
  return options;
};

/**
 * A quote form field's behavior. Its visible label and error message are content, in the quote
 * section (`src/content/sections/quote.md`), under `fields.<name>`.
 */
export interface QuoteField {
  /** The control's `name`, and the key in a `QuoteRequest`. */
  name: string;
  /** The label in the emailed request. */
  mailLabel: string;
  control: 'input' | 'checkboxes' | 'textarea';
  /** The input `type`; text when left out. */
  type?: 'email' | 'tel';
  autocomplete?: string;
  required: boolean;
  /** A regular expression the whole value must match. */
  pattern?: string;
  /** Checked on submit; the quote section gives these fields an error message. */
  checked?: true;
}

const nonBlank = '.*\\S.*';

/**
 * Every quote form field, in form order. The form markup, the `QuoteRequest` shape, the
 * value collection and the email body all come from this list.
 */
export const quoteFields = [
  {
    name: 'name',
    mailLabel: 'Name',
    control: 'input',
    autocomplete: 'name',
    required: true,
    pattern: nonBlank,
    checked: true,
  },
  {
    name: 'phone',
    mailLabel: 'Phone',
    control: 'input',
    type: 'tel',
    autocomplete: 'tel',
    required: true,
    pattern: '\\D*(\\d\\D*){10,}',
    checked: true,
  },
  {
    name: 'email',
    mailLabel: 'Email',
    control: 'input',
    type: 'email',
    autocomplete: 'email',
    required: false,
    checked: true,
  },
  {
    name: 'address',
    mailLabel: 'Street address',
    control: 'input',
    autocomplete: 'street-address',
    required: true,
    pattern: nonBlank,
    checked: true,
  },
  { name: 'service', mailLabel: 'Services', control: 'checkboxes', required: false },
  { name: 'message', mailLabel: 'Message', control: 'textarea', required: false },
] as const satisfies readonly QuoteField[];

/** A filled-in request, keyed by field name. `service` holds the chosen options' visible labels, comma separated. */
export type QuoteRequest = Record<(typeof quoteFields)[number]['name'], string>;

/** Builds a request by reading every field's value with `read`, trimmed. */
export const collectQuoteRequest = (read: (field: QuoteField) => string) =>
  Object.fromEntries(quoteFields.map((field) => [field.name, read(field).trim()])) as QuoteRequest;

/** A `mailto:` link to the business with the request as the subject and body (CRLF line breaks). */
export const buildQuoteMailto = (to: string, request: QuoteRequest) => {
  const body = quoteFields
    .map((field) => `${field.mailLabel}: ${request[field.name]}`)
    .join('\n')
    .replace(/\r?\n/gu, '\r\n');
  const subject = request.service ? `Proposal request: ${request.service}` : 'Proposal request';
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};
