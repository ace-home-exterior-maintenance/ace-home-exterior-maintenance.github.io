/**
 * Site settings that aren't content: the canonical URL, language and repository metadata. The
 * business name, phone, email, page title and description are content, in `src/content/business.md`.
 */
export interface SiteConfig {
  /** Production canonical URL. `PUBLIC_SITE_URL` overrides it at build time. */
  url: string;
  author: string;
  repository: string;
  language: string;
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

const requireHttpsUrl = (value: string): string => {
  if (!/^https:\/\/[^\s/]+/u.test(value)) throw new TypeError('url must be an absolute HTTPS URL.');
  return value;
};

export const defineSiteConfig = (config: SiteConfig) =>
  Object.freeze({
    url: requireHttpsUrl(config.url),
    author: validateOptionalText(config.author, 'author'),
    repository: validateOptionalText(config.repository, 'repository'),
    language: requireText(config.language, 'language'),
  });

export const site = defineSiteConfig({
  url: 'https://www.acehomeexterior.com',
  author: 'Ace Home Exterior Maintenance',
  repository: 'ace-home-exterior-maintenance/ace-home-exterior-maintenance.github.io',
  language: 'en',
});
