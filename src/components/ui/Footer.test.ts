import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';

import Footer from './Footer.astro';

const render = async (props: Record<string, unknown>, slots: Record<string, string>) => {
  const container = await AstroContainer.create();
  return container.renderToString(Footer, { props, slots });
};

test('renders a contentinfo footer on the dark band with a daisyUI footer grid', async () => {
  const html = await render({}, { default: '<div>Brand</div><div>Contact</div>' });
  expect(html).toMatch(/^<footer class="bg-neutral text-neutral-content focus-ring-highlight">/);
  expect(html).toContain(
    '<div class="container mx-auto px-4 max-w-5xl footer"><div>Brand</div><div>Contact</div></div>',
  );
});

test('renders a full-width bottom row only when it has content', async () => {
  expect(await render({}, { default: 'Brand' })).not.toContain('col-span-full');
  expect(await render({}, { default: 'Brand', bottom: '© 2026' })).toContain(
    '<div class="col-span-full text-sm">© 2026</div>',
  );
});

test('maps the surface and passes container size and layout classes', async () => {
  const html = await render({ surface: 'primary', containerSize: 'md', class: 'gap-8 py-10' }, { default: 'Brand' });
  expect(html).toContain('<footer class="bg-primary text-primary-content focus-ring-highlight">');
  expect(html).toContain('class="container mx-auto px-4 max-w-4xl footer gap-8 py-10"');
});
