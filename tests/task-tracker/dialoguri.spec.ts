import { test, expect } from '@playwright/test';
import { inchidePromoAutomat } from '../helpers/chaos';

test.beforeEach(async ({ page }) => {
  await inchidePromoAutomat(page);
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('salvarea offline afișează alerta de rețea', async ({
  page,
  context,
}) => {
  const mesaje: string[] = [];
  page.once('dialog', async (dialog) => {
    mesaje.push(`${dialog.type()}: ${dialog.message()}`);
    await dialog.accept();
  });
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const salveaza = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });

  await context.setOffline(true);
  await input.fill('Salvare fără rețea');
  await salveaza.click();

  await expect
    .poll(() => mesaje)
    .toEqual(['alert: Eroare la salvarea pe rețea!']);
  await expect(salveaza).toHaveText('Salvează');
  await expect(input).toHaveValue('Salvare fără rețea');
  await expect(page.getByRole('listitem')).toHaveCount(5);
  // TT-61: aici „Salvează” rămâne dezactivat – bug cunoscut (cap. 5)
  await context.setOffline(false);
});

test('ștergerea offline readuce rândul', async ({ page, context }) => {
  const mesaje: string[] = [];
  page.once('dialog', async (dialog) => {
    mesaje.push(dialog.message());
    await dialog.accept();
  });
  const rand = page
    .getByRole('listitem')
    .filter({ hasText: 'quis ut nam facilis et officia qui' });
  const sterge = rand.getByRole('button', { name: 'Șterge' });

  await context.setOffline(true);
  await sterge.click();

  await expect.poll(() => mesaje).toEqual(['Eroare de rețea la ștergere!']);
  await expect(sterge).toHaveText('Șterge');
  await expect(sterge).toBeEnabled();
  await expect(rand).toHaveCSS('opacity', '1');
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await context.setOffline(false);
});
