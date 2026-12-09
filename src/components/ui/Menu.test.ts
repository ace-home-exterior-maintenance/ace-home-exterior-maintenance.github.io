import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';

import Menu from './Menu.astro';

const items = [
  { label: 'Services', href: '/#services' },
  { label: 'Plans', href: '/#plans' },
];

const render = async (props: Record<string, unknown>) => {
  const container = await AstroContainer.create();
  return container.renderToString(Menu, { props });
};

test('renders a named navigation landmark with a vertical daisyUI menu of links', async () => {
  const html = await render({ label: 'Mobile navigation', items });
  expect(html).toMatch(/^<nav aria-label="Mobile navigation">/);
  expect(html).toContain('<ul class="menu menu-vertical menu-md" role="list">');
  expect(html).toContain('<li><a href="/#services">Services</a></li><li><a href="/#plans">Plans</a></li>');
});

test('maps direction and size to daisyUI modifiers', async () => {
  const html = await render({ label: 'Primary navigation', items, direction: 'horizontal', size: 'lg' });
  expect(html).toContain('class="menu menu-horizontal menu-lg"');
});

test('keeps link text and hover and focus states light on the green surface', async () => {
  const html = await render({ label: 'Primary navigation', items, surface: 'primary' });
  expect(html).toContain(
    'class="menu menu-vertical menu-md text-primary-content [&amp;_a:focus-visible]:text-primary-content [&amp;_a:focus-visible]:bg-primary-content/10 [&amp;_a:hover]:bg-primary-content/10"',
  );
});

test('passes classes to the landmark and the list', async () => {
  const html = await render({ label: 'Primary navigation', items, class: 'hidden md:block', listClass: 'p-0' });
  expect(html).toContain('<nav aria-label="Primary navigation" class="hidden md:block">');
  expect(html).toContain('class="menu menu-vertical menu-md p-0"');
});
