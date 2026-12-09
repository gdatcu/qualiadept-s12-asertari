import { test, expect } from '@playwright/test';
import { inchidePromoAutomat } from '../helpers/chaos';

// ATENȚIE: fișier de anti-pattern-uri. Nu copia acest stil în suite.

test.beforeEach(async ({ page }) => {
  await inchidePromoAutomat(page);
});

test('fotografia count() făcută prea devreme', async ({ page }) => {
  await page.goto('/');
  // ❌ count() citește o singură dată, înainte să vină GET-ul
  const numar = await page.getByRole('listitem').count();
  expect(numar).toBe(5); // pică intenționat: de regulă numar este 0
});

test('isVisible trece doar datorită așteptării', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
  // ❌ trece numai pentru că linia de mai sus a așteptat deja
  expect(await page.getByText('delectus aut autem').isVisible()).toBe(true);
  expect(await page.getByText('API Online').isVisible()).toBe(true);
});

test('varianta web-first a aceleiași verificări', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await expect(page.getByText('delectus aut autem')).toBeVisible();
});
