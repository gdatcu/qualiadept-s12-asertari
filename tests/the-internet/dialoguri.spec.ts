import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/javascript_alerts');
});

test('alerta fără listener e închisă automat', async ({ page }) => {
  await page.getByRole('button', { name: 'Click for JS Alert' }).click();
  await expect(
    page.getByText('You successfully clicked an alert'),
  ).toBeVisible();
});

test('Confirm acceptat afișează Ok', async ({ page }) => {
  const mesaje: string[] = [];
  page.once('dialog', async (dialog) => {
    mesaje.push(`${dialog.type()}: ${dialog.message()}`);
    await dialog.accept();
  });
  await page.getByRole('button', { name: 'Click for JS Confirm' }).click();

  await expect(page.getByText('You clicked: Ok')).toBeVisible();
  expect(mesaje).toEqual(['confirm: I am a JS Confirm']);
});

test('Confirm refuzat afișează Cancel', async ({ page }) => {
  page.once('dialog', async (dialog) => {
    await dialog.dismiss();
  });
  await page.getByRole('button', { name: 'Click for JS Confirm' }).click();
  await expect(page.getByText('You clicked: Cancel')).toBeVisible();
});

test('Prompt primește textul nostru', async ({ page }) => {
  page.once('dialog', async (dialog) => {
    await dialog.accept('QualiAdept S12');
  });
  await page.getByRole('button', { name: 'Click for JS Prompt' }).click();
  await expect(page.getByText('You entered: QualiAdept S12')).toBeVisible();
});
