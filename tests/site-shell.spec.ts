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
// Playwright has no role for <summary>, so the native menu toggle is found by its text.
const menuToggle = (page: Page) => header(page).locator('summary', { hasText: 'Menu' });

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
    await expect(menuToggle(page)).toBeHidden();
    await expect(header(page).getByRole('navigation', { name: 'Mobile navigation' })).toBeHidden();
  });

  test('the skip link comes first in tab order, before the banner and its navigation', async ({
    browserName,
    page,
  }) => {
    await page.goto(resolvePreviewPath('/'));

    // Desktop Safari only moves focus to links with Option+Tab.
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
    await expect(page.getByRole('banner')).toHaveCount(1);
    await expect(page.getByRole('contentinfo')).toHaveCount(1);
    await expect(page.locator('script[src]')).toHaveCount(0);
  });

  test('the header stays at the top while scrolling, and section links land below it', async ({ page }) => {
    await page.goto(resolvePreviewPath('/'));
    await header(page)
      .getByRole('navigation', { name: 'Primary navigation' })
      .getByRole('link', { name: 'Plans', exact: true })
      .click();

    await expect(page).toHaveURL(/#plans$/u);
    await expect.poll(async () => (await header(page).boundingBox())?.y).toBe(0);
    const headerBottom = await header(page).evaluate((element) => element.getBoundingClientRect().bottom);
    const plansHeading = page.getByRole('region', { name: /plans/iu }).getByRole('heading', { level: 2 });
    await expect
      .poll(() => plansHeading.evaluate((element) => element.getBoundingClientRect().top))
      .toBeGreaterThanOrEqual(headerBottom);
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

test.describe('on a phone screen without JavaScript', () => {
  test.use({ viewport: { width: 375, height: 700 }, javaScriptEnabled: false });

  test('the native menu still opens and its links are reachable and work', async ({ browserName, page }) => {
    await page.goto(resolvePreviewPath('/'));

    const toggle = menuToggle(page);
    const dropdown = toggle.locator('xpath=..');
    const menu = header(page).getByRole('navigation', { name: 'Mobile navigation' });
    await expect(dropdown).not.toHaveAttribute('open');
    await expect(menu).toBeHidden();

    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(dropdown).toHaveAttribute('open', '');
    for (const [label, href] of sectionLinks) {
      await expect(menu.getByRole('link', { name: label, exact: true })).toHaveAttribute(
        'href',
        resolvePreviewPath(href),
      );
      await expect(menu.getByRole('link', { name: label, exact: true })).toBeVisible();
    }

    // Desktop Safari only moves focus to links with Option+Tab.
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
    await expect(menu.getByRole('link', { name: 'Services' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#services$/u);
  });
});

test.describe('on a phone screen', () => {
  test.use({ viewport: { width: 375, height: 700 } });

  test('the phone number stays visible in the header', async ({ page }) => {
    await page.goto(resolvePreviewPath('/'));

    await expect(header(page).getByRole('link', { name: /770-715-9157/u })).toBeVisible();
  });

  test('the menu toggle opens and closes the menu by keyboard, announcing its state', async ({ browserName, page }) => {
    await page.goto(resolvePreviewPath('/'));

    const toggle = menuToggle(page);
    const dropdown = toggle.locator('xpath=..');
    const menu = header(page).getByRole('navigation', { name: 'Mobile navigation' });

    await expect(dropdown).toHaveJSProperty('open', false);
    await expect(menu).toBeHidden();

    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(dropdown).toHaveJSProperty('open', true);
    await expect(menu.getByRole('link', { name: 'Services' })).toBeVisible();

    // Desktop Safari only moves focus to links with Option+Tab.
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
    await expect(menu.getByRole('link', { name: 'Services' })).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(dropdown).toHaveJSProperty('open', false);
    await expect(menu).toBeHidden();
    await expect(toggle).toBeFocused();

    await page.keyboard.press(' ');
    await expect(dropdown).toHaveJSProperty('open', true);
    await page.keyboard.press(' ');
    await expect(dropdown).toHaveJSProperty('open', false);
  });

  test('screen readers hear whether the menu is expanded', async ({ browserName, page }) => {
    test.skip(browserName !== 'chromium', 'Reads the accessibility tree through the Chrome DevTools Protocol.');
    await page.goto(resolvePreviewPath('/'));

    const cdp = await page.context().newCDPSession(page);
    const announcedExpanded = async () => {
      const { nodes } = await cdp.send('Accessibility.getFullAXTree');
      const toggle = nodes.find(
        (node) => node.name?.value === 'Menu' && node.properties?.some((p) => p.name === 'focusable'),
      );
      return toggle?.properties?.find((property) => property.name === 'expanded')?.value.value;
    };

    expect(await announcedExpanded()).toBe(false);
    await menuToggle(page).click();
    await expect.poll(announcedExpanded).toBe(true);
  });

  test('the menu opens by pointer and closes on an outside click or after choosing a link', async ({ page }) => {
    await page.goto(resolvePreviewPath('/'));

    const toggle = menuToggle(page);
    const dropdown = toggle.locator('xpath=..');
    const menu = header(page).getByRole('navigation', { name: 'Mobile navigation' });

    await toggle.click();
    await expect(menu).toBeVisible();
    await toggle.click();
    await expect(menu).toBeHidden();

    await toggle.click();
    await page.getByRole('main').click({ position: { x: 10, y: 400 } });
    await expect(dropdown).toHaveJSProperty('open', false);
    await expect(menu).toBeHidden();

    await toggle.click();
    await menu.getByRole('link', { name: 'Areas' }).click();
    await expect(dropdown).toHaveJSProperty('open', false);
    await expect(menu).toBeHidden();
    await expect(page).toHaveURL(/#areas$/u);
  });
});
