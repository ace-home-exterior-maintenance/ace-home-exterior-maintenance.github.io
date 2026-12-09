export interface SiteLink {
  label: string;
  href: string;
}

export interface BusinessDetails {
  /** Displayed phone number, for example `770-715-9157`. */
  phone: string;
  email: string;
  baseCity: string;
  region: string;
  /** One-sentence summary of the service area, shown in the footer. */
  serviceAreaSummary: string;
}

export interface SiteConfig {
  name: string;
  /** Home page title, shown in search results and when the site is shared. */
  title: string;
  description: string;
  /** Production canonical URL. `PUBLIC_SITE_URL` overrides it at build time. */
  url: string;
  business: BusinessDetails;
  author: string;
  repository: string;
  language: string;
  navigation: readonly SiteLink[];
  socialLinks: readonly SiteLink[];
}

const requireText = (value: string, field: string): string => {
  const normalizedValue = value.trim();

  if (!normalizedValue) {
    throw new TypeError(`${field} must not be empty.`);
  }

  return normalizedValue;
};

const validateOptionalText = (value: string, field: string): string => {
  const normalizedValue = value.trim();
  if (/\p{Cc}/u.test(normalizedValue)) throw new TypeError(`${field} must not contain control characters.`);
  return normalizedValue;
};

const requireLinks = (links: readonly SiteLink[], field: string): readonly SiteLink[] =>
  Object.freeze(
    links.map((link, index) => ({
      label: requireText(link.label, `${field}[${index}].label`),
      href: requireText(link.href, `${field}[${index}].href`),
    })),
  );

/** The phone number's digits only, for example `7707159157`. */
const phoneDigits = (phone: string) => phone.replace(/\D/gu, '');

const requirePhone = (value: string): string => {
  const phone = requireText(value, 'business.phone');
  if (phoneDigits(phone).length !== 10) throw new TypeError('business.phone must have 10 digits.');
  return phone;
};

const requireEmail = (value: string): string => {
  const email = requireText(value, 'business.email');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email)) throw new TypeError('business.email must be an email address.');
  return email;
};

const requireHttpsUrl = (value: string): string => {
  if (!/^https:\/\/[^\s/]+/u.test(value)) throw new TypeError('url must be an absolute HTTPS URL.');
  return value;
};

const defineBusiness = (business: BusinessDetails) => {
  const phone = requirePhone(business.phone);

  return Object.freeze({
    phone,
    phoneHref: `tel:${phoneDigits(phone)}`,
    /** The phone number in international form, for structured data. */
    phoneInternational: `+1-${phoneDigits(phone).replace(/^(\d{3})(\d{3})/u, '$1-$2-')}`,
    email: requireEmail(business.email),
    baseCity: requireText(business.baseCity, 'business.baseCity'),
    region: requireText(business.region, 'business.region'),
    serviceAreaSummary: requireText(business.serviceAreaSummary, 'business.serviceAreaSummary'),
  });
};

export const defineSiteConfig = (config: SiteConfig) =>
  Object.freeze({
    name: requireText(config.name, 'name'),
    title: requireText(config.title, 'title'),
    description: requireText(config.description, 'description'),
    url: requireHttpsUrl(config.url),
    business: defineBusiness(config.business),
    author: validateOptionalText(config.author, 'author'),
    repository: validateOptionalText(config.repository, 'repository'),
    language: requireText(config.language, 'language'),
    navigation: requireLinks(config.navigation, 'navigation'),
    socialLinks: requireLinks(config.socialLinks, 'socialLinks'),
  });

export const site = defineSiteConfig({
  name: 'Ace Home Exterior Maintenance',
  title: 'Ace Home Exterior Maintenance | Lawn Care in Roswell, GA',
  description:
    'Weekly and biweekly lawn mowing, turf care and exterior cleaning for homes and businesses in Roswell, ' +
    'Alpharetta, Milton and nearby.',
  url: 'https://acehomeexterior.com',
  business: {
    phone: '770-715-9157',
    // TODO: confirm the business email address; the mock-up does not list one.
    email: 'hello@acehomeexterior.com',
    baseCity: 'Roswell',
    region: 'GA',
    serviceAreaSummary:
      'Based in Roswell, serving Alpharetta, Milton, Sandy Springs, Johns Creek, Canton and Woodstock.',
  },
  author: 'Ace Home Exterior Maintenance',
  repository: 'ace-home-exterior-maintenance/ace-home-exterior-maintenance.github.io',
  language: 'en',
  navigation: [
    { label: 'Services', href: '/#services' },
    { label: 'Plans', href: '/#plans' },
    { label: 'Areas', href: '/#areas' },
    { label: 'Request a proposal', href: '/#quote' },
  ],
  socialLinks: [],
});
