/**
 * How the quote form submits. This is the single switch for its submit behavior.
 *
 * - `fallback`: opens a pre-filled `mailto:` message to the business email and says plainly
 *   that nothing was sent automatically, with the phone number as a tap-to-call link.
 *
 * To add the Cloudflare Pages Function + Turnstile backend later, add `'pages-function'` to
 * `QuoteFormMode`, add its handler next to `fallback` in the `submit` map of
 * `src/components/sections/Quote.astro`, and set `quoteFormMode` to it here.
 */
export type QuoteFormMode = 'fallback';

export const quoteFormMode: QuoteFormMode = 'fallback';
