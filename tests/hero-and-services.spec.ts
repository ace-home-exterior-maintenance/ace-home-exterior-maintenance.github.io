import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import { resolvePreviewPath } from './support/site';

const services = [
  ['Lawn mowing', 'Mowed, trimmed, edged and blown off on every visit'],
  ['Turf care program', '9 rounds of fertilizer, weed control and lime a year.'],
  ['Pressure washing', 'Driveways, walks, patios and siding.'],
  ['Mulch and pine straw', 'Fresh beds, installed and refreshed.'],
  ['Leaf removal', 'From blow-to-curb to full haul-away.'],
  ['Window cleaning', 'Inside and out.'],
  ['Debris cleanup', 'Storm branches and yard waste hauled off.'],
] as const;

const serviceEntries = readdirSync(resolve('src/content/services')).filter((file) => file.endsWith('.yaml'));

const servicesSection = (page: Page) => page.getByRole('region', { name: 'What we take care of' });

test.beforeEach(async ({ page }) => {
  await page.goto(resolvePreviewPath('/'));
});

test('the hero has the only top-level heading, a proposal call to action and the phone number', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  const hero = page.getByRole('region', { name: 'First impressions start at the curb.' });
  await expect(hero.getByRole('heading', { level: 1 })).toBeVisible();

  await expect(hero.getByRole('link', { name: 'Request a proposal' })).toHaveAttribute(
    'href',
    resolvePreviewPath('/#quote'),
  );
  await expect(hero.getByRole('link', { name: /770-715-9157/u })).toHaveAttribute('href', 'tel:7707159157');
});

test('the services section lists every service from content with its description', async ({ page }) => {
  const section = servicesSection(page);
  const headings = section.getByRole('heading', { level: 3 });

  expect(serviceEntries).toHaveLength(services.length);
  for (const [title, summary] of services) {
    await expect(section.getByRole('heading', { level: 3, name: title, exact: true }).first()).toBeVisible();
    await expect(section).toContainText(summary);
  }
  await expect(headings.filter({ visible: true })).toHaveCount(services.length);
});

test('the nav Services link reaches the services section', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Services' }).click();

  await expect(page).toHaveURL(/#services$/u);
  await expect(servicesSection(page)).toBeInViewport();
});

test.describe('the turf care rounds', () => {
  const rounds = (page: Page) =>
    servicesSection(page)
      .getByRole('listitem')
      .filter({ hasText: /^\s*\d/u });

  // Find the toggle by its starting label, then keep a handle that survives the label change.
  const findToggle = async (page: Page) => {
    const controls = await servicesSection(page)
      .getByRole('button', { name: 'See the 9 rounds' })
      .getAttribute('aria-controls');
    return {
      toggle: servicesSection(page).locator(`button[aria-controls="${controls}"]`),
      panel: page.locator(`#${controls}`),
    };
  };

  test('start collapsed and toggle by mouse', async ({ page }) => {
    const { toggle, panel } = await findToggle(page);

    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(panel).toBeHidden();

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(toggle).toHaveText('Hide the 9 rounds');
    await expect(panel).toBeVisible();
    await expect(rounds(page)).toHaveCount(9);
    await expect(panel).toContainText('Jan 1 to Feb 10');
    await expect(panel).toContainText('Lime to balance the soil for next season.');

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toHaveText('See the 9 rounds');
    await expect(panel).toBeHidden();
  });

  test('toggle by keyboard', async ({ page }) => {
    const { toggle, panel } = await findToggle(page);

    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(panel).toBeVisible();

    await page.keyboard.press('Space');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toHaveText('See the 9 rounds');
    await expect(panel).toBeHidden();
  });

  test('the rounds come right after their toggle in reading and Tab order', async ({ page, browserName }) => {
    const { toggle, panel } = await findToggle(page);
    const nextItem = toggle.locator('xpath=ancestor::li[1]/following-sibling::li[1]');
    await expect(nextItem).toHaveAttribute('id', (await toggle.getAttribute('aria-controls')) ?? '');

    await toggle.focus();
    await page.keyboard.press('Enter');
    // WebKit only tabs to links with Option held, as Safari does by default.
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');

    await expect(panel.getByRole('link', { name: 'Add turf care to my proposal' })).toBeFocused();
  });
});
