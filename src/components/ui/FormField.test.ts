import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';

import FormField from './FormField.astro';

const render = async (props: Record<string, unknown>) => {
  const container = await AstroContainer.create();
  return container.renderToString(FormField, { props });
};

test('renders a labelled text input in a daisyUI fieldset, described by its hint', async () => {
  const html = await render({ id: 'quote-name', name: 'name', label: 'Name', hint: 'Who we should ask for.' });
  expect(html).toMatch(/^<div class="fieldset content-start text-base">/);
  expect(html).toContain(
    '<label for="quote-name" class="label whitespace-normal font-semibold text-base-content">Name</label>',
  );
  expect(html).toMatch(
    /<input id="quote-name" name="name" type="text" aria-describedby="quote-name-hint" class="input w-full">/,
  );
  expect(html).toContain('<p id="quote-name-hint" class="text-sm text-muted">Who we should ask for.</p>');
  expect(html).not.toContain('-error');
});

test.each(['email', 'tel'] as const)('renders a %s input', async (type) => {
  const html = await render({ id: 'f', name: 'f', label: 'F', hint: 'H', type });
  expect(html).toContain(`type="${type}"`);
});

test('links an error message element after the hint and passes control attributes through', async () => {
  const html = await render({
    id: 'quote-phone',
    name: 'phone',
    label: 'Phone',
    hint: 'We call to book the visit.',
    type: 'tel',
    errorMessage: 'Enter a phone number we can call.',
    required: true,
    pattern: '\\d+',
    autocomplete: 'tel',
  });
  expect(html).toMatch(
    /<input id="quote-phone" name="phone" type="tel" aria-describedby="quote-phone-hint quote-phone-error" data-error="Enter a phone number we can call." class="input w-full" required pattern="\\d\+" autocomplete="tel">/,
  );
  expect(html).toContain('<p id="quote-phone-error" class="text-sm text-error"></p>');
});

test('renders a checkbox group named by its legend and described by its hint', async () => {
  const html = await render({
    id: 'quote-service',
    name: 'service',
    label: 'Services',
    hint: 'Pick any that apply.',
    control: 'checkboxes',
    options: [
      { value: 'weekly-mowing', label: 'Weekly mowing' },
      { value: 'something-else', label: 'Something else' },
    ],
    class: 'sm:col-span-2',
  });
  expect(html).toMatch(
    /^<fieldset id="quote-service" aria-describedby="quote-service-hint" class="fieldset content-start text-base sm:col-span-2"><legend [^>]*>Services<\/legend>/,
  );
  for (const [value, label] of [
    ['weekly-mowing', 'Weekly mowing'],
    ['something-else', 'Something else'],
  ]) {
    expect(html).toMatch(
      new RegExp(
        `<label [^>]*><input type="checkbox" name="service" value="${value}" class="checkbox[^"]*">${label}</label>`,
      ),
    );
  }
  expect(html).toContain('<p id="quote-service-hint" class="text-sm text-muted">Pick any that apply.</p>');
  expect(html).not.toContain('<select');
});

test('renders a three-row textarea and extra wrapper classes', async () => {
  const html = await render({
    id: 'quote-message',
    name: 'message',
    label: 'Anything we should know',
    hint: 'Gate codes or pets.',
    control: 'textarea',
    class: 'sm:col-span-2',
  });
  expect(html).toMatch(/^<div class="fieldset content-start text-base sm:col-span-2">/);
  expect(html).toContain(
    '<textarea id="quote-message" name="message" rows="3" aria-describedby="quote-message-hint" class="textarea w-full"></textarea>',
  );
});
