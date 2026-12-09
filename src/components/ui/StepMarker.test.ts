import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';

import StepMarker from './StepMarker.astro';

const render = async (props: Record<string, unknown>) =>
  (await AstroContainer.create()).renderToString(StepMarker, { props });

test('renders a medium green circle with the step number, hidden from screen readers', async () => {
  const html = await render({ number: 2 });
  expect(html).toBe(
    '<span aria-hidden="true" class="flex flex-none items-center justify-center rounded-full bg-primary font-bold text-highlight size-10">2</span>',
  );
});

test('has a small size with smaller text', async () => {
  const html = await render({ number: 9, size: 'sm' });
  expect(html).toContain(
    'class="flex flex-none items-center justify-center rounded-full bg-primary font-bold text-highlight size-7 text-sm"',
  );
  expect(html).toContain('>9</span>');
});
