import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import Footer from '../navigation/Footer.astro';
import Header from '../navigation/Header.astro';
import Areas from './Areas.astro';
import Hero from './Hero.astro';
import NotFound from './NotFound.astro';
import Plans from './Plans.astro';
import Quote from './Quote.astro';
import Services from './Services.astro';

// The content layer is unavailable under Vitest, so these tests feed the sections edited copy
// through the content accessors and check that it reaches the rendered page.
const content = vi.hoisted(() => ({
  sections: {} as Record<string, unknown>,
  business: {} as Record<string, unknown>,
  services: [] as unknown[],
}));

vi.mock('../../content/entries', async () => {
  const { defineBusiness } = await import('../../lib/content/business');
  const { parseSection } = await import('../../lib/content/sections');
  const { parseServiceAreas } = await import('../../lib/service-areas');
  const areas = parseServiceAreas([
    { id: 'milton', data: { name: 'Milton', state: 'GA', order: 1 } },
    { id: 'canton', data: { name: 'Canton', state: 'GA', order: 2 } },
  ]);
  return {
    getServiceAreas: async () => areas,
    getBusiness: async () => defineBusiness(content.business, areas),
    getSection: async (name: Parameters<typeof parseSection>[0]) => parseSection(name, content.sections[name]),
    getServices: async () => content.services,
    getPlans: async () => [
      {
        id: 'weekly',
        name: 'Weekly',
        visitsSummary: 'Often.',
        inclusions: ['Mowing'],
        service: 'weekly-mowing',
        order: 1,
      },
    ],
    getProcessSteps: async () => [{ title: 'Walk-through', description: 'We measure.', order: 1 }],
  };
});

const field = (label: string, error?: string) => ({ label, hint: `${label} hint`, ...(error && { error }) });

const turfCare = {
  title: 'Turf care',
  summary: 'Rounds.',
  order: 1,
  icon: 'turf',
  featured: false,
  rounds: [{ dates: 'Jan', treatment: 'Lime.' }],
};

const mowing = { title: 'Mowing', summary: 'Stripes.', order: 0, icon: 'mowing', featured: true };

beforeEach(() => {
  content.services = [turfCare];
  content.business = {
    name: 'Edited Lawn Co',
    phone: '404-555-0199',
    email: 'edited@example.com',
    baseCity: 'milton',
    title: '{name}',
    description: 'Edited description.',
  };
  content.sections = {
    header: {
      navigation: [{ label: 'Edited nav', href: '/#plans' }],
      primaryNavigationLabel: 'Edited primary',
      mobileNavigationLabel: 'Edited mobile',
      menuLabel: 'Edited menu',
      skipLinkLabel: 'Edited skip',
    },
    hero: {
      heading: 'Edited heading',
      intro: 'Edited intro in {nearbyAreas}.',
      action: { label: 'Edited action', href: '/#areas' },
      callLabel: 'phone us on {phone}',
      promises: ['Edited promise'],
    },
    services: {
      eyebrow: 'Edited eyebrow',
      heading: 'Edited services',
      featuredEyebrow: 'Edited main',
      showRoundsLabel: 'Show all {count}',
      hideRoundsLabel: 'Hide all {count}',
    },
    plans: {
      eyebrow: 'Edited plans eyebrow',
      heading: 'Edited plans',
      pricingNote: 'Edited pricing.',
      actionLabel: 'Book {plan}',
      stepsLabel: 'Edited steps',
    },
    areas: { heading: 'Edited areas', intro: 'Home base {baseCity}.' },
    quote: {
      eyebrow: 'Edited contact',
      heading: 'Edited quote',
      intro: 'Edited quote intro.',
      contactPrompt: 'Edited prompt',
      formLabel: 'Edited form',
      fields: {
        name: field('Edited name', 'Edited name error'),
        phone: field('Edited phone', 'Edited phone error'),
        email: field('Edited email', 'Edited email error'),
        address: field('Edited address', 'Edited address error'),
        service: field('Edited service'),
        message: field('Edited message'),
      },
      planOptionLabel: '{plan} plan',
      otherOptionLabel: 'Edited other',
      submitLabel: 'Edited submit',
      fallbackMessage: 'Edited fallback, call {phone}.',
      fallbackRetryPrompt: 'Edited retry prompt {retryLink}!',
      fallbackRetryLabel: 'edited retry',
    },
    footer: { areasSummary: 'Based in {baseCity}, also {otherAreas}.', copyright: '(c) {year} {name}' },
    'not-found': {
      title: 'Edited title',
      description: 'Edited description.',
      eyebrow: 'Edited 404 eyebrow',
      heading: 'Edited 404 heading',
      intro: 'Edited 404 intro.',
      action: { label: 'Edited home', href: '/#top' },
      callLabel: 'ring {phone}',
    },
  };
});

const render = async (component: Parameters<AstroContainer['renderToString']>[0]) =>
  (await AstroContainer.create()).renderToString(component);

describe('sections render their copy from content', () => {
  it('the header', async () => {
    const html = await render(Header);
    expect(html).toContain('Edited nav');
    expect(html).toContain('Edited menu');
    expect(html).toContain('aria-label="Edited primary"');
    expect(html).toContain('aria-label="Edited mobile"');
    expect(html).toMatch(/<details class="dropdown[^"]*"/u);
    expect(html).not.toContain('aria-expanded');
    expect(html).toContain('alt="Edited Lawn Co"');
    expect(html).toContain('href="tel:4045550199"');
  });

  it('the header starts with the skip link', async () => {
    const html = await render(Header);
    expect(html).toMatch(/^<a href="#main-content"[^>]*>Edited skip<\/a>\s*<header/u);
  });

  it('the hero', async () => {
    const html = await render(Hero);
    expect(html).toContain('Edited heading');
    expect(html).toContain('Edited intro in Milton, Canton and nearby.');
    expect(html).toMatch(/href="\/#areas"[^>]*>Edited action</u);
    expect(html).toContain('phone us on 404-555-0199');
    expect(html).toContain('Edited promise');
  });

  it('the services', async () => {
    const html = await render(Services);
    for (const text of ['Edited eyebrow', 'Edited services', '>Show all 1<', '>Hide all 1<']) {
      expect(html).toContain(text);
    }
  });

  it('the main service card shows its icon when it has no photo', async () => {
    content.services = [mowing, turfCare];
    const html = await render(Services);
    expect(html).toContain('Edited main');
    expect(html).not.toContain('<picture');
  });

  it('the main service card shows its photo, described, lazily and at a fixed size', async () => {
    const image = {
      src: { src: '/src/assets/services/lawn.jpg', width: 1600, height: 1200, format: 'jpg' },
      alt: 'An edited striped lawn.',
    };
    content.services = [{ ...mowing, image }, turfCare];
    const html = await render(Services);
    const picture = /<picture>.*?<\/picture>/su.exec(html)?.[0] ?? '';

    expect(picture).toMatch(/<source[^>]*type="image\/avif"/u);
    expect(picture).toMatch(/<source[^>]*type="image\/webp"/u);
    expect(picture).toMatch(/<img[^>]*alt="An edited striped lawn\."/u);
    expect(picture).toMatch(/<img[^>]*loading="lazy"/u);
    expect(picture).toMatch(/<img[^>]*width="\d+"[^>]*height="\d+"|<img[^>]*height="\d+"[^>]*width="\d+"/u);
    // The turf care card is not the main service, so it never gets a photo or loses its icon.
    expect(html.match(/<picture>/gu)).toHaveLength(1);
  });

  it('the plans', async () => {
    const html = await render(Plans);
    for (const text of [
      'Edited plans eyebrow',
      'Edited plans',
      'Often. Edited pricing.',
      'Book weekly',
      'aria-label="Edited steps"',
    ]) {
      expect(html).toContain(text);
    }
  });

  it('the areas', async () => {
    const html = await render(Areas);
    expect(html).toContain('Edited areas');
    expect(html).toContain('Home base Milton.');
  });

  it('the quote form', async () => {
    const html = await render(Quote);
    for (const text of [
      'Edited contact',
      'Edited quote',
      'Edited quote intro.',
      'Edited prompt',
      'aria-label="Edited form"',
      'Edited name',
      'Edited message hint',
      'data-error="Edited phone error"',
      'Weekly plan',
      'Edited other',
      'Edited submit',
      'Edited fallback, call',
      '>404-555-0199</a>',
      'mailto:edited@example.com',
    ]) {
      expect(html).toContain(text);
    }
  });

  it('the quote form’s retry link, inside its sentence', async () => {
    const html = await render(Quote);
    expect(html).toMatch(/Edited retry prompt <a class="link" data-mailto>edited retry<\/a>!/u);
  });

  it('the footer', async () => {
    const html = await render(Footer);
    expect(html).toContain('Based in Milton, also Canton.');
    expect(html).toContain(`(c) ${new Date().getFullYear()} Edited Lawn Co`);
    expect(html).toMatch(/<footer class="bg-neutral[^"]*">/u);
    expect(html).toContain('href="tel:4045550199"');
  });

  it('the missing-page message', async () => {
    const html = await render(NotFound);
    expect(html).toContain('Edited 404 eyebrow');
    expect(html).toMatch(/<h1 id="not-found-title"[^>]*>Edited 404 heading<\/h1>/u);
    expect(html).toContain('Edited 404 intro.');
    expect(html).toMatch(/href="\/#top"[^>]*>Edited home</u);
    expect(html).toContain('ring 404-555-0199');
  });
});
