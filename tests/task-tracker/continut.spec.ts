import { test, expect } from '@playwright/test';
import { inchidePromoAutomat } from '../helpers/chaos';

test.beforeEach(async ({ page }) => {
  await inchidePromoAutomat(page);
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('identitatea paginii este cea așteptată', async ({ page }) => {
  await expect(page).toHaveTitle('QA Task Tracker Pro');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'QA Task Tracker',
  );
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(2);
  await expect(page.getByText('API Online')).toBeVisible();
});

test('lista inițială are ordinea serverului', async ({ page }) => {
  const randuri = page.getByRole('listitem');
  await expect(randuri).toContainText([
    'delectus aut autem',
    'quis ut nam facilis et officia qui',
    'fugiat veniam minus',
    'et porro tempora',
    'laboriosam mollitia et enim quasi adipisci quia provident illum',
  ]);
  await expect(randuri.getByText('Medie', { exact: true })).toHaveCount(5);
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(0);
});

test('eticheta de prioritate: text vs. afișare', async ({ page }) => {
  const eticheta = page
    .getByRole('listitem')
    .filter({ hasText: 'delectus aut autem' })
    .getByText('Medie', { exact: true });

  await expect(eticheta).toHaveText('Medie');
  await expect(eticheta).toHaveText('MEDIE', { useInnerText: true });
});

test('linkul Raport ține pasul cu lista', async ({ page }) => {
  const raport = page.getByRole('link', { name: 'Raport' });
  await expect(raport).toHaveAttribute(
    'href',
    'raport.html?total=5&finalizate=0',
  );

  await page
    .getByRole('checkbox', { name: 'Finalizat: delectus aut autem' })
    .check();
  await expect(raport).toHaveAttribute('href', /total=5&finalizate=1$/);

  const rand = page
    .getByRole('listitem')
    .filter({ hasText: 'et porro tempora' });
  await rand.getByRole('button', { name: 'Șterge' }).click();
  await expect(rand).not.toBeAttached();
  await expect(raport).toHaveAttribute('href', /total=4&finalizate=1$/);
});
