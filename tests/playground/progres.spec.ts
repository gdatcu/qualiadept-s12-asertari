import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/progressbar');
});

test('bara pornește de la 25%', async ({ page }) => {
  const bara = page.getByRole('progressbar');
  await expect(bara).toHaveAttribute('aria-valuenow', '25');
  await expect(bara).toHaveText('25%');
});

test('oprim bara când atinge 75%', async ({ page }) => {
  test.slow();
  const bara = page.getByRole('progressbar');
  await page.getByRole('button', { name: 'Start', exact: true }).click();

  await expect
    .poll(() => bara.evaluate((el) => Number(el.ariaValueNow)), {
      message: 'bara trebuie să ajungă la 75%',
      intervals: [100],
      timeout: 20_000,
    })
    .toBeGreaterThanOrEqual(75);
  await page.getByRole('button', { name: 'Stop', exact: true }).click();

  await expect(page.getByText(/Result: \d, duration: \d+/)).toBeVisible();
  await expect(bara).toHaveAttribute('aria-valuenow', /^(7[5-9]|8[0-4])$/);
});
