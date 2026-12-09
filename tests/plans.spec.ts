import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import { resolvePreviewPath } from './support/site';

const plansSection = (page: Page) => page.getByRole('region', { name: 'Two plans. One flat monthly bill.' });

test('the plans section shows both mowing plans and the three-step process', async ({ page }) => {
  await page.goto(resolvePreviewPath('/'));
  const section = plansSection(page);

  const weekly = section.getByRole('article', { name: 'Weekly', exact: true });
  await expect(weekly).toContainText('Most popular');
  await expect(weekly).toContainText('About 40 visits a year.');
  await expect(weekly).toContainText('Priced by property.');
  await expect(weekly.getByRole('listitem')).toHaveCount(4);
  await expect(weekly.getByRole('listitem').first()).toHaveText('Mowed every week, March through October');

  const biweekly = section.getByRole('article', { name: 'Biweekly', exact: true });
  await expect(biweekly).toContainText('About 20 visits a year.');
  await expect(biweekly).not.toContainText('Most popular');
  await expect(biweekly.getByRole('listitem')).toHaveCount(4);

  const steps = section.getByRole('list', { name: 'How it works' }).getByRole('listitem');
  await expect(steps).toHaveCount(3);
  await expect(steps.nth(0)).toContainText('Free walk-through');
  await expect(steps.nth(0)).toContainText('We measure the property with you.');
  await expect(steps.nth(1)).toContainText('Written proposal');
  await expect(steps.nth(2)).toContainText('One flat bill');
});

test('each plan button links to the quote form with that plan’s service', async ({ page }) => {
  await page.goto(resolvePreviewPath('/'));
  const section = plansSection(page);

  await expect(section.getByRole('link', { name: 'Request a weekly proposal' })).toHaveAttribute(
    'href',
    resolvePreviewPath('/?service=weekly-mowing#quote'),
  );
  await expect(section.getByRole('link', { name: 'Request a biweekly proposal' })).toHaveAttribute(
    'href',
    resolvePreviewPath('/?service=biweekly-mowing#quote'),
  );
});

test('the Plans nav link reaches the plans section', async ({ page }) => {
  await page.goto(resolvePreviewPath('/'));

  await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Plans' }).click();

  await expect(page).toHaveURL(/#plans$/u);
  await expect(plansSection(page)).toBeInViewport();
});
