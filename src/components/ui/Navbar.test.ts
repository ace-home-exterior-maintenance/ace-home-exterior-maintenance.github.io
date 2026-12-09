import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';

import Navbar from './Navbar.astro';

const render = async (props: Record<string, unknown>, slots: Record<string, string>) => {
  const container = await AstroContainer.create();
  return container.renderToString(Navbar, { props, slots });
};

test('places the start and end slots in daisyUI navbar regions', async () => {
  const html = await render({}, { start: '<a href="/">Logo</a>', end: '<a href="tel:1">Call</a>' });
  expect(html).toMatch(
    /^<div class="navbar"><div class="navbar-start"><a href="\/">Logo<\/a><\/div><div class="navbar-end"><a href="tel:1">Call<\/a><\/div><\/div>$/,
  );
});

test('renders a center region only when it has content', async () => {
  expect(await render({}, { start: 'Logo' })).not.toContain('navbar-center');
  expect(await render({}, { center: 'Links' })).toContain('<div class="navbar-center">Links</div>');
});

test('leaves out empty start and end regions', async () => {
  const html = await render({}, { center: 'Links' });
  expect(html).not.toContain('navbar-start');
  expect(html).not.toContain('navbar-end');
});

test('passes layout classes to the bar and its start and end regions', async () => {
  const html = await render(
    { class: 'gap-3 px-0', startClass: 'w-auto', endClass: 'flex-1 gap-3' },
    { start: 'Logo', end: 'Call' },
  );
  expect(html).toContain('<div class="navbar gap-3 px-0">');
  expect(html).toContain('<div class="navbar-start w-auto">Logo</div>');
  expect(html).toContain('<div class="navbar-end flex-1 gap-3">Call</div>');
});
