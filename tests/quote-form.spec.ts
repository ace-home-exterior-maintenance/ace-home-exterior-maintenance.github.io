import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import { resolvePreviewPath } from './support/site';

const quoteSection = (page: Page) => page.getByRole('region', { name: 'Request a proposal' });
const quoteForm = (page: Page) => quoteSection(page).getByRole('form', { name: 'Proposal request' });
const serviceGroup = (page: Page) => quoteForm(page).getByRole('group', { name: 'Services' });
/** Waits until exactly these service checkboxes, by value, are ticked. */
const expectTicked = async (page: Page, values: readonly string[]) => {
  const ticked = serviceGroup(page).getByRole('checkbox', { checked: true });
  await expect(ticked).toHaveCount(values.length);
  for (const [index, value] of values.entries()) await expect(ticked.nth(index)).toHaveAttribute('value', value);
};

const hints = new Map([
  ['Name', 'Who we should ask for.'],
  ['Phone', 'We’ll call or text to set up a time to walk the property.'],
  ['Email (optional)', 'If you’d like the written proposal by email.'],
  ['Street address', 'The property you’d like us to look at.'],
  ['Anything we should know', 'Gate codes, pets, problem spots or the best time to reach you.'],
]);

const expectedOptions = [
  'Weekly mowing',
  'Biweekly mowing',
  'Turf care program',
  'Pressure washing',
  'Mulch or pine straw',
  'Leaf removal',
  'Window cleaning',
  'Something else',
];

test('the form has a visibly labelled field for each detail and every service option', async ({ page }) => {
  await page.goto(resolvePreviewPath('/'));
  const form = quoteForm(page);

  for (const [label, hint] of hints) {
    const field = form.getByLabel(label, { exact: true });
    await expect(field).toBeVisible();
    await expect(form.getByText(hint, { exact: true })).toBeVisible();
    await expect(field).toHaveAccessibleDescription(hint);
  }
  const services = serviceGroup(page);
  await expect(services).toHaveAccessibleDescription('Pick any that apply. You can add more in the message.');
  for (const option of expectedOptions) {
    await expect(services.getByRole('checkbox', { name: option, exact: true })).not.toBeChecked();
  }
  await expect(services.getByRole('checkbox')).toHaveCount(expectedOptions.length);
});

test('the hero call to action lands on the form', async ({ page }) => {
  await page.goto(resolvePreviewPath('/'));

  await page
    .getByRole('region', { name: 'First impressions start at the curb.' })
    .getByRole('link', { name: 'Request a proposal' })
    .click();

  await expect(page).toHaveURL(/#quote$/u);
  await expect(quoteForm(page)).toBeInViewport();
});

for (const [button, value] of [
  ['Request a weekly proposal', 'weekly-mowing'],
  ['Request a biweekly proposal', 'biweekly-mowing'],
] as const) {
  test(`"${button}" lands on the form with its plan selected`, async ({ page }) => {
    await page.goto(resolvePreviewPath('/'));

    await page
      .getByRole('region', { name: 'Two plans. One flat monthly bill.' })
      .getByRole('link', { name: button })
      .click();

    await expect(page).toHaveURL(new RegExp(`\\?service=${value}#quote$`, 'u'));
    await expectTicked(page, [value]);
    await expect(quoteForm(page)).toBeInViewport();
  });
}

test('"Add turf care to my proposal" lands on the form with turf care selected', async ({ page }) => {
  await page.goto(resolvePreviewPath('/'));
  const services = page.getByRole('region', { name: 'What we take care of' });

  await services.locator('summary', { hasText: 'See the 9 rounds' }).click();
  await services.getByRole('link', { name: 'Add turf care to my proposal' }).click();

  await expect(serviceGroup(page).getByRole('checkbox', { name: 'Turf care program' })).toBeChecked();
  await expectTicked(page, ['turf-care']);
});

test('a direct link ticks its service, and an unknown one ticks nothing', async ({ page }) => {
  await page.goto(resolvePreviewPath('/?service=window-cleaning#quote'));
  await expect(serviceGroup(page).getByRole('checkbox', { name: 'Window cleaning' })).toBeChecked();
  await expectTicked(page, ['window-cleaning']);

  await page.goto(resolvePreviewPath('/?service=roof-repair#quote'));
  await expectTicked(page, []);
});

test('an invalid submission shows and links an error on each invalid field and nothing claims it was sent', async ({
  page,
}) => {
  await page.goto(resolvePreviewPath('/#quote'));
  const form = quoteForm(page);

  await form.getByLabel('Email (optional)', { exact: true }).fill('not-an-email');
  await form.getByRole('button', { name: 'Request my proposal' }).click();

  for (const [label, error] of [
    ['Name', 'Enter your name.'],
    ['Phone', 'Enter a phone number we can call.'],
    ['Email (optional)', 'Enter a valid email address, or leave it blank.'],
    ['Street address', 'Enter the property’s street address.'],
  ] as const) {
    const field = form.getByLabel(label, { exact: true });
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    // The error is linked after the hint, so focusing the field announces both.
    await expect(field).toHaveAccessibleDescription(`${hints.get(label)} ${error}`);
    await expect(form.getByText(error)).toBeVisible();
  }
  await expect(form.getByLabel('Name', { exact: true })).toBeFocused();
  await expect(form.getByRole('status')).toHaveText('');
});

test('a valid submission builds the pre-filled email and says it has not been sent yet', async ({ page }) => {
  await page.goto(resolvePreviewPath('/?service=pressure-washing#quote'));
  const form = quoteForm(page);

  await form.getByLabel('Name', { exact: true }).fill('Pat Lee');
  await form.getByLabel('Phone', { exact: true }).fill('770-555-0100');
  await form.getByLabel('Email (optional)', { exact: true }).fill('pat@example.com');
  await form.getByLabel('Street address', { exact: true }).fill('1 Main St, Roswell');
  await form.getByRole('checkbox', { name: 'Leaf removal' }).check();
  await form.getByLabel('Anything we should know', { exact: true }).fill('Driveway & walk');
  await form.getByRole('button', { name: 'Request my proposal' }).click();

  const status = form.getByRole('status');
  await expect(status).toContainText('Your request hasn’t been sent yet.');
  await expect(status).toContainText('Your email app should open with your details — send that email, or call us at');
  // The page can't tell whether an email app opened, so it must not claim one did.
  await expect(status).not.toContainText(/\bwas sent\b|\bwe opened\b/iu);
  await expect(status.getByRole('link', { name: 'open the email again' })).toHaveAttribute(
    'href',
    'mailto:acehomeexterior@gmail.com?subject=Proposal%20request%3A%20Pressure%20washing%2C%20Leaf%20removal&body=' +
      'Name%3A%20Pat%20Lee%0D%0APhone%3A%20770-555-0100%0D%0AEmail%3A%20pat%40example.com%0D%0A' +
      'Street%20address%3A%201%20Main%20St%2C%20Roswell%0D%0AServices%3A%20Pressure%20washing%2C%20Leaf%20removal%0D%0A' +
      'Message%3A%20Driveway%20%26%20walk',
  );
  await expect(status.getByRole('link', { name: '770-715-9157' })).toHaveAttribute('href', 'tel:7707159157');
  await expect(form.getByLabel('Name', { exact: true })).not.toHaveAttribute('aria-invalid', 'true');
  await expect(form.getByLabel('Name', { exact: true })).toHaveAccessibleDescription(hints.get('Name')!);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the section still offers the phone number and email address', async ({ page }) => {
    await page.goto(resolvePreviewPath('/#quote'));
    const section = quoteSection(page);

    await expect(section.getByRole('link', { name: '770-715-9157' }).first()).toHaveAttribute('href', 'tel:7707159157');
    await expect(section.getByRole('link', { name: 'acehomeexterior@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:acehomeexterior@gmail.com',
    );
  });
});
