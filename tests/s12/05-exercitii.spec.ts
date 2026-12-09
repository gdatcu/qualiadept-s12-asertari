import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('salvarea eșuată nu adaugă rândul și nu schimbă raportul', async ({
  page,
  context,
}) => {
  const mesaje: string[] = [];
  page.once('dialog', async (dialog) => {
    mesaje.push(dialog.message());
    await dialog.accept();
  });
  await page.getByPlaceholder('validare login').fill('Fantomă');
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  await expect.poll(() => mesaje).toEqual(['Eroare la salvarea pe rețea!']);
  await expect(page.getByRole('listitem').filter({ hasText: 'Fantomă' }))
    .toHaveCount(0);
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await expect(page.getByRole('link', { name: 'Raport' }))
    .toHaveAttribute('href', /total=5&finalizate=0/);
  await context.setOffline(false);
});

test('reîncercarea reușește după modificarea textului', async ({
  page,
  context,
}) => {
  const input = page.getByPlaceholder('validare login');
  const salveaza = page.getByRole('button', { name: 'Salvează', exact: true });
  await input.fill('Task de reîncercat');
  await context.setOffline(true);

  const dialogPromise = page.waitForEvent('dialog');
  await salveaza.click();
  const dialog = await dialogPromise;
  expect(dialog.message()).toBe('Eroare la salvarea pe rețea!');
  await dialog.accept();
  await context.setOffline(false);

  await input.fill('Task reîncercat');
  await expect(salveaza).toBeEnabled();
  await salveaza.click();

  await expect(page.getByRole('listitem')).toHaveCount(6);
  await expect(page.getByRole('listitem').last())
    .toContainText('Task reîncercat');
  await expect(input).toHaveValue('');
});

test('salvarea online nu deschide niciun dialog', async ({ page }) => {
  const neasteptate: string[] = [];
  page.on('dialog', async (dialog) => {
    neasteptate.push(`${dialog.type()}: ${dialog.message()}`);
    await dialog.dismiss();
  });

  await page.getByPlaceholder('validare login').fill('Fără alertă');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Fără alertă' }))
    .toBeVisible();

  expect(neasteptate, 'dialoguri neașteptate').toEqual([]);
});
