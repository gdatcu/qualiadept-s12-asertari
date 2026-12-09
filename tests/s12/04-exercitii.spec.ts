import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('ghidul complet: conținut, confirmare, pagină intactă', async ({
  page,
}) => {
  const ghid = page.getByTitle('Ghid rapid').contentFrame();
  const buton = ghid.getByRole('button', { name: 'Am înțeles' });

  await expect(ghid.getByRole('heading', { name: 'Ghid rapid' }))
    .toBeVisible();
  await expect(ghid.getByText('Scrie numele scenariului')).toBeVisible();
  await expect(ghid.getByText('Butonul Raport deschide')).toBeVisible();

  await buton.click();
  await expect(ghid.getByRole('status')).toHaveText('Ghid citit ✓');
  await expect(buton).toBeDisabled();

  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('un task nou crește totalul din raport la 6', async ({ page }) => {
  await page.getByPlaceholder('validare login').fill('Verificare raport');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(6);

  const link = page.getByRole('link', { name: 'Raport' });
  await expect(link)
    .toHaveAttribute('href', 'raport.html?total=6&finalizate=0');

  const popupPromise = page.waitForEvent('popup');
  await link.click();
  const raport = await popupPromise;

  await expect(raport.getByText('Total: 6')).toBeVisible();
  await expect(raport.getByText('Finalizate: 0')).toBeVisible();
  await raport.close();
});

test('fiecare raport e o fotografie a momentului', async ({
  page,
  context,
}) => {
  const link = page.getByRole('link', { name: 'Raport' });

  const primulPromise = page.waitForEvent('popup');
  await link.click();
  const primul = await primulPromise;
  await expect(primul.getByText('Finalizate: 0')).toBeVisible();

  await page.getByText('et porro tempora', { exact: true }).click();
  await expect(page.getByLabel('Finalizat: et porro tempora'))
    .toBeChecked();
  await expect(link)
    .toHaveAttribute('href', 'raport.html?total=5&finalizate=1');

  const alDoileaPromise = page.waitForEvent('popup');
  await link.click();
  const alDoilea = await alDoileaPromise;

  await expect(alDoilea).toHaveURL(/raport\.html\?total=5&finalizate=1$/);
  await expect(alDoilea.getByText('Finalizate: 1')).toBeVisible();
  await expect(primul.getByText('Finalizate: 0')).toBeVisible();
  expect(context.pages()).toHaveLength(3);

  await primul.close();
  await alDoilea.close();
  expect(context.pages()).toHaveLength(1);
});
