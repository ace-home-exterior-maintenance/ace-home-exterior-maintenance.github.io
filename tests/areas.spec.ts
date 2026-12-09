import { expect, test } from '@playwright/test';

import { readContentFolder } from './support/content';
import { resolvePreviewPath } from './support/site';

const areasContent = readContentFolder<{ name: string; order: number }>('src/content/areas');

const areaNamesInContentOrder = areasContent.toSorted((a, b) => a.order - b.order).map((area) => area.name);

test('the "Where we work" section lists every service area from content, in order', async ({ page }) => {
  await page.goto(resolvePreviewPath('/'));

  const section = page.getByRole('region', { name: 'Where we work' });
  await expect(section).toContainText('Based in Roswell, serving the communities around it.');
  await expect(section.getByRole('list').getByRole('listitem')).toHaveText(areaNamesInContentOrder);
});

test('the "Areas" nav link takes the visitor to the service areas', async ({ page }) => {
  await page.goto(resolvePreviewPath('/'));

  await page
    .getByRole('banner')
    .getByRole('navigation', { name: 'Primary navigation' })
    .getByRole('link', { name: 'Areas', exact: true })
    .click();

  await expect(page).toHaveURL(/#areas$/u);
  await expect(page.getByRole('region', { name: 'Where we work' })).toBeInViewport();
});
