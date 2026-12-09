import { test, expect } from '@playwright/test';

const BUTOANE = [
  'Hide',
  'Removed',
  'Zero Width',
  'Overlapped',
  'Opacity 0',
  'Visibility Hidden',
  'Display None',
  'Offscreen',
];

test.beforeEach(async ({ page }) => {
  await page.goto('/visibility');
});

test('înainte de Hide toate butoanele se văd', async ({ page }) => {
  for (const nume of BUTOANE) {
    await expect(
      page.getByRole('button', { name: nume, exact: true }),
      `butonul „${nume}” ar trebui să fie vizibil`,
    ).toBeVisible();
  }
});

test('după Hide fiecare buton are starea lui', async ({ page }) => {
  const buton = (name: string) =>
    page.getByRole('button', { name, exact: true, includeHidden: true });
  await buton('Hide').click();

  await expect.soft(buton('Removed')).not.toBeAttached();
  await expect.soft(buton('Zero Width')).toBeHidden();
  await expect.soft(buton('Overlapped')).toBeVisible();
  await expect.soft(buton('Opacity 0')).toBeVisible();
  await expect.soft(buton('Opacity 0')).toHaveCSS('opacity', '0');
  await expect.soft(buton('Visibility Hidden')).toBeHidden();
  await expect.soft(buton('Display None')).toBeHidden();
  await expect.soft(buton('Offscreen')).toBeVisible();
  await expect(buton('Offscreen')).not.toBeInViewport();
});
