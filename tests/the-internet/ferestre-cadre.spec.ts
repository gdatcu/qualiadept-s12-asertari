import { test, expect } from '@playwright/test';

test('linkul Click Here deschide New Window', async ({ page }) => {
  await page.goto('/windows');
  await expect(
    page.getByRole('heading', { name: 'Opening a new window' }),
  ).toBeVisible();

  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Click Here' }).click();
  const fereastra = await popupPromise;
  await fereastra.waitForLoadState();

  await expect(fereastra).toHaveURL(/\/windows\/new$/);
  await expect(fereastra).toHaveTitle('New Window');
  await expect(
    fereastra.getByRole('heading', { name: 'New Window' }),
  ).toBeVisible();
  await fereastra.close();
  expect(page.context().pages()).toHaveLength(1);
});

test('cadrele imbricate se citesc pe nume', async ({ page }) => {
  await page.goto('/nested_frames');

  const mijloc = page.frame({ name: 'frame-middle' });
  if (!mijloc) throw new Error('Cadrul frame-middle lipsește');
  await expect(mijloc.getByText('MIDDLE', { exact: true })).toBeVisible();

  const jos = page.frame({ name: 'frame-bottom' });
  if (!jos) throw new Error('Cadrul frame-bottom lipsește');
  await expect(jos.getByText('BOTTOM', { exact: true })).toBeVisible();
});

test('frameLocator înlănțuit citește LEFT și RIGHT', async ({ page }) => {
  await page.goto('/nested_frames');
  const sus = page.frameLocator('frame[name="frame-top"]');
  const stanga = sus.frameLocator('frame[name="frame-left"]');
  const dreapta = sus.frameLocator('frame[name="frame-right"]');

  await expect(stanga.getByText('LEFT', { exact: true })).toBeVisible();
  await expect(dreapta.getByText('RIGHT', { exact: true })).toBeVisible();
});
