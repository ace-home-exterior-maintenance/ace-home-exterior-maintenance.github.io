import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';

import HeroBanner from './HeroBanner.astro';

const render = async (props: Record<string, unknown>, slots: Record<string, string> = {}) => {
  const container = await AstroContainer.create();
  return container.renderToString(HeroBanner, { props, slots });
};

test('is a daisyUI hero section named by its top-level heading', async () => {
  const html = await render({ id: 'top', titleId: 'hero-title', heading: 'Curb appeal.' });
  expect(html).toMatch(
    /<section id="top" aria-labelledby="hero-title" class="hero [^"]*bg-primary text-primary-content focus-ring-highlight/,
  );
  expect(html).toMatch(/class="container mx-auto px-4 max-w-5xl hero-content /);
  expect(html).toMatch(/<h1 id="hero-title" class="text-4xl font-bold sm:text-6xl">Curb appeal.<\/h1>/);
});

test('renders the lead text, actions and media slots', async () => {
  const html = await render(
    { id: 'top', titleId: 'hero-title', heading: 'Curb appeal.', lead: 'Mowing nearby.' },
    { actions: '<a href="/#quote">Ask</a>', media: '<img src="/logo.png" alt="">' },
  );
  expect(html).toContain('<p class="max-w-xl text-lg sm:text-xl text-neutral-content">Mowing nearby.</p>');
  expect(html).toMatch(/<div class="flex flex-wrap items-center gap-x-6 gap-y-3"><a href="\/#quote">Ask<\/a><\/div>/);
  expect(html.indexOf('<img src="/logo.png"')).toBeLessThan(html.indexOf('<h1'));
});

test('leaves out the lead, actions and media when not given', async () => {
  const html = await render({ id: 'top', titleId: 'hero-title', heading: 'Curb appeal.' });
  expect(html).not.toContain('<p');
  expect(html).not.toContain('flex-wrap');
});

test('switches colors on the cream surface, takes a second-level heading and extra classes', async () => {
  const html = await render({
    id: 'intro',
    titleId: 'intro-title',
    heading: 'Welcome',
    lead: 'Hello.',
    surface: 'base',
    headingLevel: 2,
    class: 'border-t',
  });
  expect(html).toMatch(/<section id="intro" aria-labelledby="intro-title" class="hero py-12 sm:py-20 border-t"/);
  expect(html).toContain('<h2 id="intro-title"');
  expect(html).toContain('text-muted">Hello.</p>');
});
