import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';

import Collapse from './Collapse.astro';

const render = async (props: Record<string, unknown>, slots: Record<string, string>) => {
  const container = await AstroContainer.create();
  return container.renderToString(Collapse, { props, slots });
};

test('renders a closed native disclosure whose summary is the title', async () => {
  const html = await render({}, { title: 'See the rounds', default: '<p>Round 1</p>' });
  expect(html).toMatch(/<details class="collapse collapse-arrow outline-none">/);
  expect(html).toMatch(/<summary class="collapse-title">See the rounds<\/summary>/);
  expect(html).toMatch(/<div class="collapse-content"><p>Round 1<\/p><\/div>/);
  expect(html).not.toMatch(/<details[^>]* open/);
});

test('swaps to the open title while open, using CSS only', async () => {
  const html = await render({}, { title: 'See the rounds', 'title-open': 'Hide the rounds' });
  expect(html).toContain('<span class="[[open]&gt;summary&gt;&amp;]:hidden">See the rounds</span>');
  expect(html).toContain('<span class="hidden [[open]&gt;summary&gt;&amp;]:inline">Hide the rounds</span>');
  expect(html).not.toContain('<script');
});

test.each([
  ['plus', 'collapse collapse-plus outline-none'],
  ['none', 'collapse outline-none'],
] as const)('maps the %s icon to daisyUI classes', async (icon, classes) => {
  const html = await render({ icon }, { title: 'T' });
  expect(html).toContain(`<details class="${classes}">`);
});

test('can start open, join an exclusive group and take layout classes', async () => {
  const html = await render(
    { open: true, name: 'faq', id: 'rounds', class: 'mt-auto', titleClass: 'font-bold', contentClass: 'px-0' },
    { title: 'T' },
  );
  expect(html).toMatch(/<details id="rounds" name="faq" open class="collapse collapse-arrow outline-none mt-auto">/);
  expect(html).toContain('<summary class="collapse-title font-bold">');
  expect(html).toContain('<div class="collapse-content px-0">');
});
