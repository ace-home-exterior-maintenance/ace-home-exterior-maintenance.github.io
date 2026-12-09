import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';

import Section from './Section.astro';

const render = async (props: Record<string, unknown>, slots: Record<string, string> = {}) => {
  const container = await AstroContainer.create();
  return container.renderToString(Section, { props, slots });
};

test('names the section by its heading through aria-labelledby', async () => {
  const html = await render({ id: 'plans', heading: 'Two plans.' }, { default: '<p>Body</p>' });
  expect(html).toMatch(/<section id="plans" aria-labelledby="plans-title" class="py-16 sm:py-24"/);
  expect(html).toMatch(/<h2 id="plans-title" class="text-4xl font-bold sm:text-5xl">Two plans.<\/h2>/);
  expect(html).toContain('<p>Body</p>');
  expect(html).not.toContain('text-gold');
});

test('renders the eyebrow and intro in brand colors for cream and sage surfaces', async () => {
  const html = await render({
    id: 'quote',
    heading: 'Request a proposal',
    eyebrow: 'Contact',
    intro: 'We walk it.',
    surface: 'sage',
  });
  expect(html).toContain('class="bg-base-200 py-16 sm:py-24"');
  expect(html).toContain('<p class="font-bold text-gold">Contact</p>');
  expect(html).toContain('<p class="text-lg text-muted">We walk it.</p>');
});

test('switches text and focus colors on the green surface and accepts compact spacing', async () => {
  const html = await render({
    id: 'areas',
    heading: 'Where we work',
    eyebrow: 'Areas',
    intro: 'Based nearby.',
    surface: 'primary',
    spacing: 'md',
    headingSize: 'md',
  });
  expect(html).toContain('class="bg-primary text-primary-content focus-ring-highlight py-16"');
  expect(html).toContain('<p class="font-bold text-highlight">Areas</p>');
  expect(html).toContain('<p class="text-lg text-neutral-content">Based nearby.</p>');
  expect(html).toContain('<h2 id="areas-title" class="text-4xl font-bold">');
});

test('passes layout classes to the container and header, and renders the header slot', async () => {
  const html = await render(
    { id: 'quote', heading: 'Quote', class: 'border-t', containerClass: 'grid gap-10', headerClass: 'space-y-4' },
    { header: '<a href="tel:1">Call</a>', default: '<form></form>' },
  );
  expect(html).toContain('class="py-16 sm:py-24 border-t"');
  expect(html).toMatch(/class="container mx-auto px-4 max-w-5xl grid gap-10"/);
  expect(html).toMatch(/<div class="space-y-4">.*<a href="tel:1">Call<\/a><\/div>/s);
});

test('renders the heading as the page h1 when asked', async () => {
  const html = await render({ id: 'not-found', heading: 'That page is not here.', headingLevel: 1 });
  expect(html).toMatch(/<h1 id="not-found-title" class="text-4xl font-bold sm:text-5xl">That page is not here.<\/h1>/);
});
