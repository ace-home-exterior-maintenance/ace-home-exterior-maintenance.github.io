/** Values a content template can name, for example `{ baseCity: 'Roswell' }` for `{baseCity}`. */
export type TemplateValues = Readonly<Record<string, string | number>>;

/** A filled placeholder, kept separate so a template can render it as markup (a phone link, say). */
export interface TemplatePlaceholder {
  name: string;
  value: string;
}

const placeholderPattern = /\{([A-Za-z]+)\}/gu;

/**
 * Splits content copy such as `or call {phone}` into text and filled placeholders. A placeholder
 * without a value throws, so a typo in content fails the build instead of reaching the page.
 */
export const templateParts = (template: string, values: TemplateValues): (string | TemplatePlaceholder)[] =>
  template
    .split(placeholderPattern)
    .map((part, index) => {
      if (index % 2 === 0) return part;
      const value = values[part];
      if (value === undefined) throw new TypeError(`Unknown placeholder {${part}} in "${template}".`);
      return { name: part, value: String(value) };
    })
    .filter((part) => part !== '');

/** Fills every `{name}` placeholder in content copy with its value. */
export const fillTemplate = (template: string, values: TemplateValues) =>
  templateParts(template, values)
    .map((part) => (typeof part === 'string' ? part : part.value))
    .join('');
