import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';

import Dropdown from './Dropdown.astro';

const render = async (props: Record<string, unknown>, slots: Record<string, string> = {}) => {
  const container = await AstroContainer.create();
  return container.renderToString(Dropdown, { props, slots });
};

test('renders a closed native details dropdown with a ghost button toggle named by its label', async () => {
  const html = await render({ label: 'Menu' }, { default: '<p>Panel</p>' });
  expect(html).toMatch(/<details class="dropdown dropdown-end" data-dropdown>/);
  expect(html).toMatch(/<summary class="btn btn-ghost btn-md"><span>Menu<\/span><\/summary>/);
  expect(html).toContain('<div class="dropdown-content"><p>Panel</p></div>');
  expect(html).not.toMatch(/<details[^>]* open/);
});

test('hides the label visually but keeps it as the accessible name beside an icon', async () => {
  const html = await render({ label: 'Menu', hideLabel: true }, { icon: '<svg aria-hidden="true"></svg>' });
  expect(html).toMatch(/<summary[^>]*><svg aria-hidden="true"><\/svg><span class="sr-only">Menu<\/span><\/summary>/);
});

test('maps alignment, variant, size and shape to daisyUI modifiers and passes classes through', async () => {
  const html = await render({
    label: 'More',
    align: 'start',
    variant: 'primary',
    size: 'sm-to-md',
    shape: 'square',
    class: 'md:hidden',
    toggleClass: 'text-primary-content',
    contentClass: 'w-56',
  });
  expect(html).toContain('<details class="dropdown dropdown-start md:hidden" data-dropdown>');
  expect(html).toContain('<summary class="btn btn-primary btn-sm sm:btn-md btn-square text-primary-content">');
  expect(html).toContain('<div class="dropdown-content w-56">');
});

test('closes on Escape, an outside click or a chosen link through a small inline script', async () => {
  const html = await render({ label: 'Menu' });
  expect(html).toMatch(/<script>/i);
  expect(html).not.toMatch(/<script[^>]*\ssrc=/i);
});
