import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('task-ul urgent apare ultimul în listă', async ({ page }) => {
  const prioritate = page.getByLabel('Prioritate', { exact: true });
  await page.getByPlaceholder('validare login').fill('Verificare export CSV');
  await prioritate.selectOption('high');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  await expect(page.getByRole('listitem')).toHaveText([
    /delectus aut autem/,
    /quis ut nam facilis/,
    /fugiat veniam minus/,
    /et porro tempora/,
    /laboriosam mollitia/,
    /Verificare export CSV/,
  ]);
  const eticheta = page.getByRole('listitem')
    .filter({ hasText: 'Verificare export CSV' })
    .getByText('Ridicată', { exact: true });
  await expect(eticheta).toHaveText('RIDICATĂ', { useInnerText: true });
  await expect(prioritate).toHaveValue('medium');
});

test('linkul Raport numără totalul și finalizatele', async ({ page }) => {
  await page.getByPlaceholder('validare login').fill('Task pentru raport');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(6);

  await page.getByLabel('Finalizat: delectus aut autem').check();
  await page.getByLabel('Finalizat: et porro tempora').check();

  await expect(page.getByRole('link', { name: 'Raport' })).toHaveAttribute(
    'href',
    /raport\.html\?total=6&finalizate=2/,
  );
});

test('raportul afișează numerele din adresă', async ({ page }) => {
  await page.goto('/raport.html?total=6&finalizate=2');

  await expect(page).toHaveTitle('Raport – QA Task Tracker');
  await expect(page).toHaveURL(/raport\.html\?total=6&finalizate=2$/);
  await expect(page.getByText('Total: 6')).toHaveText('Total: 6');
  await expect(page.getByText('Finalizate: 2')).toHaveText('Finalizate: 2');
});
