import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';

import Badge from './Badge.astro';

test('renders an accent badge by default with its slot', async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(Badge, { slots: { default: 'Most popular' } });
  expect(html).toMatch(/<span class="badge badge-accent badge-md">Most popular<\/span>/);
});

test.each([
  ['primary', 'sm', 'badge badge-primary badge-sm'],
  ['neutral', 'lg', 'badge badge-neutral badge-lg'],
  ['outline', 'md', 'badge badge-outline badge-md'],
] as const)('maps variant %s and size %s to daisyUI classes', async (variant, size, classes) => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(Badge, {
    props: { variant, size, class: 'font-bold' },
    slots: { default: 'New' },
  });
  expect(html).toContain(`class="${classes} font-bold"`);
});
