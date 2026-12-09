import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';

import Button from './Button.astro';

test('renders a primary medium button with its slot as the name', async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(Button, { slots: { default: 'Send' } });
  expect(html).toMatch(/<button[^>]*type="button"/);
  expect(html).toMatch(/class="btn btn-primary btn-md"/);
  expect(html).toContain('Send');
});

test.each([
  ['accent', 'lg', 'btn btn-accent btn-lg'],
  ['neutral', 'sm', 'btn btn-neutral btn-sm'],
  ['ghost', 'md', 'btn btn-ghost btn-md'],
  ['link', 'md', 'btn btn-link btn-md'],
] as const)('maps variant %s and size %s to daisyUI classes', async (variant, size, classes) => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(Button, { props: { variant, size }, slots: { default: 'Go' } });
  expect(html).toContain(`class="${classes}"`);
});

test('keeps the submit type, extra classes and attributes such as an icon-only label', async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(Button, {
    props: { type: 'submit', class: 'w-full', 'aria-label': 'Menu' },
    slots: { default: '<svg aria-hidden="true"></svg>' },
  });
  expect(html).toMatch(/type="submit"/);
  expect(html).toContain('class="btn btn-primary btn-md w-full"');
  expect(html).toContain('aria-label="Menu"');
});

test('grows from small to medium at the sm breakpoint and can be square for an icon', async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(Button, {
    props: { variant: 'ghost', size: 'sm-to-md', shape: 'square', 'aria-label': 'Menu' },
    slots: { default: '<svg aria-hidden="true"></svg>' },
  });
  expect(html).toContain('class="btn btn-ghost btn-sm sm:btn-md btn-square"');
});
