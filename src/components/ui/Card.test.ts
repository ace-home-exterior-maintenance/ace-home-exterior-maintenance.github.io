import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';

import Card from './Card.astro';

const render = async (props: Record<string, unknown>, slots: Record<string, string>) => {
  const container = await AstroContainer.create();
  return container.renderToString(Card, { props, slots });
};

test('renders a bordered cream article named by its title slot', async () => {
  const html = await render(
    { titleId: 'plan-weekly-title' },
    { title: 'Weekly', default: '<p>About 40 visits.</p>', actions: '<a href="/#quote">Ask</a>' },
  );
  expect(html).toMatch(/<article aria-labelledby="plan-weekly-title" class="card border border-base-300 bg-base-100">/);
  expect(html).toContain('<div class="card-body">');
  expect(html).toMatch(/<h3 id="plan-weekly-title" class="card-title">Weekly<\/h3>/);
  expect(html).toContain('<p>About 40 visits.</p>');
  expect(html).toMatch(/<div class="card-actions mt-auto"><a href="\/#quote">Ask<\/a><\/div>/);
});

test('leaves out the actions row and badge row extras when those slots are empty', async () => {
  const html = await render({ titleId: 't' }, { title: 'Plain' });
  expect(html).not.toContain('card-actions');
  expect(html).not.toContain('justify-between');
});

test('renders a badge beside the title', async () => {
  const html = await render({ titleId: 't' }, { title: 'Weekly', badge: '<span class="badge">Most popular</span>' });
  expect(html).toMatch(
    /<div class="flex flex-wrap items-center justify-between gap-3"><h3 id="t" class="card-title">Weekly<\/h3><span class="badge">Most popular<\/span><\/div>/,
  );
});

test.each([
  ['sage', 'card border border-base-300 bg-base-200'],
  ['primary', 'card bg-primary text-primary-content focus-ring-highlight'],
] as const)('maps the %s surface to theme classes', async (surface, classes) => {
  const html = await render({ titleId: 't', surface }, { title: 'T' });
  expect(html).toContain(`class="${classes}"`);
});

test('accepts another element, heading level and layout classes', async () => {
  const html = await render(
    { titleId: 't', as: 'li', headingLevel: 2, class: 'h-full', bodyClass: 'gap-4 p-8', titleClass: 'text-3xl' },
    { title: 'T' },
  );
  expect(html).toMatch(/<li aria-labelledby="t" class="card border border-base-300 bg-base-100 h-full">/);
  expect(html).toContain('<div class="card-body gap-4 p-8">');
  expect(html).toContain('<h2 id="t" class="card-title text-3xl">T</h2>');
});

test('renders media before the body and a lead above the title', async () => {
  const html = await render(
    { titleId: 't' },
    { media: '<div class="icon-panel">icon</div>', lead: '<p>Our main service</p>', title: 'Lawn mowing' },
  );
  expect(html).toMatch(
    /<div class="icon-panel">icon<\/div><div class="card-body"><p>Our main service<\/p><h3 id="t" class="card-title">Lawn mowing<\/h3>/,
  );
});
