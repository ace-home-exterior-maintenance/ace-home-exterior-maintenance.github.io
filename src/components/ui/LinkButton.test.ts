import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';

import LinkButton from './LinkButton.astro';

test('renders a link styled as a button, defaulting to primary medium', async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(LinkButton, {
    props: { href: '/#quote' },
    slots: { default: 'Request a proposal' },
  });
  expect(html).toMatch(/<a[^>]*href="\/#quote"/);
  expect(html).toContain('class="btn btn-primary btn-md"');
  expect(html).toContain('Request a proposal');
});

test('maps variant and size and keeps extra classes and attributes', async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(LinkButton, {
    props: { href: 'tel:7707159157', variant: 'accent', size: 'lg', class: 'font-bold', 'aria-label': 'Call us' },
    slots: { default: 'Call' },
  });
  expect(html).toContain('class="btn btn-accent btn-lg font-bold"');
  expect(html).toContain('aria-label="Call us"');
});

test('takes the responsive small-to-medium size', async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(LinkButton, {
    props: { href: 'tel:1', variant: 'accent', size: 'sm-to-md' },
    slots: { default: 'Call' },
  });
  expect(html).toContain('class="btn btn-accent btn-sm sm:btn-md"');
});
