import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import { resolvePreviewPath } from './support/site';

const sectionLinks = [
  ['Services', '/#services'],
  ['Plans', '/#plans'],
  ['Areas', '/#areas'],
  ['Request a proposal', '/#quote'],
] as const;

const header = (page: Page) => page.getByRole('banner');

test.describe('on a desktop screen', () => {
  test('the header shows the logo, section links and a tap-to-call number', async ({ page }) => {
    await page.goto(resolvePreviewPath('/'));

    await expect(header(page).getByRole('img', { name: 'Ace Home Exterior Maintenance' })).toBeVisible();

    const nav = header(page).getByRole('navigation', { name: 'Primary navigation' });
    for (const [label, href] of sectionLinks) {
      await expect(nav.getByRole('link', { name: label, exact: true })).toHaveAttribute(
        'href',
        resolvePreviewPath(href),
      );
    }

    await expect(header(page).getByRole('link', { name: /770-715-9157/u })).toHaveAttribute('href', 'tel:7707159157');
    await expect(header(page).getByRole('button', { name: 'Menu' })).toBeHidden();
  });

  test('every page, including the missing-page response, has the business footer', async ({ page }) => {
    for (const route of ['/', '/does-not-exist/']) {
      await page.goto(resolvePreviewPath(route));

      const footer = page.getByRole('contentinfo');
      await expect(footer).toContainText('Ace Home Exterior Maintenance');
      await expect(footer).toContainText('Based in Roswell, serving');
      await expect(footer.getByRole('link', { name: '770-715-9157' })).toHaveAttribute('href', 'tel:7707159157');
    }
  });

  test('the missing-page response offers a way back home', async ({ page }) => {
    await page.goto(resolvePreviewPath('/does-not-exist/'));

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('region', { name: 'That page is not here.' })).toBeVisible();
    await expect(page.getByRole('main').getByRole('link', { name: 'Return home' })).toHaveAttribute(
      'href',
      resolvePreviewPath('/'),
    );
  });
});

test.describe('on a phone screen', () => {
  test.use({ viewport: { width: 375, height: 700 } });

  test('the phone number stays visible in the header', async ({ page }) => {
    await page.goto(resolvePreviewPath('/'));

    await expect(header(page).getByRole('link', { name: /770-715-9157/u })).toBeVisible();
  });

  test('the menu button opens and closes the menu by keyboard', async ({ browserName, page }) => {
    await page.goto(resolvePreviewPath('/'));

    const button = header(page).getByRole('button', { name: 'Menu' });
    const menuId = await button.getAttribute('aria-controls');
    const menu = page.locator(`#${menuId}`);

    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toBeHidden();

    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(menu.getByRole('link', { name: 'Services' })).toBeVisible();

    // Desktop Safari only moves focus to links with Option+Tab.
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
    await expect(menu.getByRole('link', { name: 'Services' })).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toBeHidden();
    await expect(button).toBeFocused();
  });

  test('the menu closes on an outside click or after choosing a link', async ({ page }) => {
    await page.goto(resolvePreviewPath('/'));

    const button = header(page).getByRole('button', { name: 'Menu' });
    const menu = page.locator(`#${await button.getAttribute('aria-controls')}`);

    await button.click();
    await expect(menu).toBeVisible();
    await page.getByRole('main').click({ position: { x: 10, y: 10 } });
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toBeHidden();

    await button.click();
    await menu.getByRole('link', { name: 'Areas' }).click();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toBeHidden();
  });
});
