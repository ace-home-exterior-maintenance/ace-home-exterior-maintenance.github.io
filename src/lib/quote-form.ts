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

const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order;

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

export interface QuoteRequest {
  name: string;
  phone: string;
  email: string;
  address: string;
  /** The service's visible label. */
  service: string;
  message: string;
}

/** A `mailto:` link to the business with the request as the subject and body (CRLF line breaks). */
export const buildQuoteMailto = (to: string, request: QuoteRequest) => {
  const body = [
    `Name: ${request.name}`,
    `Phone: ${request.phone}`,
    `Email: ${request.email}`,
    `Street address: ${request.address}`,
    `Service: ${request.service}`,
    `Message: ${request.message}`,
  ]
    .join('\n')
    .replace(/\r?\n/gu, '\r\n');
  const subject = `Proposal request: ${request.service}`;
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};
