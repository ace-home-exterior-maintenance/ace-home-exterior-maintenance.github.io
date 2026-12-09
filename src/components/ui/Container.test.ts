import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';

import Container from './Container.astro';

test.each([
  [undefined, 'max-w-5xl'],
  ['sm', 'max-w-2xl'],
  ['md', 'max-w-4xl'],
] as const)('maps size %s to %s and renders its slot', async (size, width) => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(Container, {
    props: { size, class: 'space-y-8' },
    slots: { default: '<p>Inside</p>' },
  });
  expect(html).toContain(`<div class="container mx-auto px-4 ${width} space-y-8"><p>Inside</p></div>`);
});
