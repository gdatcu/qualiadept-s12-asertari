import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('fără listener, alerta este închisă automat', async ({
  page,
  context,
}) => {
  const input = page.getByPlaceholder('validare login');
  const salveaza = page.getByRole('button', { name: 'Salvează', exact: true });
  await input.fill('Task fără listener');
  await context.setOffline(true);

  await salveaza.click();

  // Testul nu „știe” că a existat o alertă: Playwright a închis-o singur.
  await expect(salveaza).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await context.setOffline(false);
});

test('salvarea offline afișează alerta și păstrează textul', async ({
  page,
  context,
}) => {
  const input = page.getByPlaceholder('validare login');
  const salveaza = page.getByRole('button', { name: 'Salvează', exact: true });
  await input.fill('Task offline');
  await expect(salveaza).toBeEnabled();
  await context.setOffline(true);

  const dialogPromise = page.waitForEvent('dialog');
  await salveaza.click();
  const dialog = await dialogPromise;
  expect(dialog.type()).toBe('alert');
  expect(dialog.message()).toBe('Eroare la salvarea pe rețea!');
  await dialog.accept();

  await expect(page.getByRole('listitem')).toHaveCount(5);
  await expect(input).toHaveValue('Task offline');
  await expect(page.getByRole('button', { name: 'Se salvează...' }))
    .toBeHidden();
  await expect(salveaza).toHaveText('Salvează');
  await context.setOffline(false);
});

test('TT-61: după salvarea eșuată, Salvează rămâne activ', {
  annotation: { type: 'bug', description: 'TT-61' },
}, async ({ page, context }) => {
  // TT-61: după un POST eșuat, finally lasă butonul dezactivat deși
  // câmpul are text. Bug raportat; scoate test.fail() după reparare.
  test.fail();
  const input = page.getByPlaceholder('validare login');
  const salveaza = page.getByRole('button', { name: 'Salvează', exact: true });
  await input.fill('Reîncercare după eroare');
  await context.setOffline(true);

  const dialogPromise = page.waitForEvent('dialog');
  await salveaza.click();
  const dialog = await dialogPromise;
  await dialog.accept();
  await context.setOffline(false);

  await expect(input).toHaveValue('Reîncercare după eroare');
  await expect(salveaza).toBeEnabled();
});

test('ștergerea offline afișează alerta și readuce rândul', async ({
  page,
  context,
}) => {
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'fugiat veniam minus' });
  const sterge = rand.getByRole('button', { name: 'Șterge', exact: true });
  await context.setOffline(true);

  const dialogPromise = page.waitForEvent('dialog');
  await sterge.click();
  const dialog = await dialogPromise;
  expect(dialog.type()).toBe('alert');
  expect(dialog.message()).toBe('Eroare de rețea la ștergere!');
  await dialog.accept();

  await expect(rand).toBeVisible();
  await expect(sterge).toBeEnabled();
  await expect(rand).toHaveCSS('opacity', '1');
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await context.setOffline(false);
});
