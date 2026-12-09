import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('Backspace golește câmpul și afișează eroarea', async ({ page }) => {
  const camp = page.getByPlaceholder('ex: Testare validare login...');
  const eroare = page.getByText('Numele task-ului nu poate fi gol!');
  const salveaza = page.getByRole('button', {
    name: 'Salvează', exact: true,
  });

  await camp.fill('a');
  await expect(salveaza).toBeEnabled();
  await camp.press('Backspace');
  await expect(eroare).toBeVisible();
  await expect(salveaza).toBeDisabled();

  await camp.pressSequentially('ab');
  await expect(eroare).toBeHidden();
  await expect(salveaza).toBeEnabled();
});

test('click pe titlu comută checkbox-ul rândului', async ({ page }) => {
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'quis ut nam facilis' });
  const titlu = rand.getByText('quis ut nam facilis et officia qui');
  const bifa = rand.getByRole('checkbox');

  await titlu.click();
  await expect(bifa).toBeChecked();
  await expect(titlu).toHaveClass(/completed/);

  await titlu.click();
  await expect(bifa).not.toBeChecked();
  await expect(titlu).not.toHaveClass(/completed/);
});

test('un text greșit trece toBeHidden fără să existe', async ({ page }) => {
  const gresit = page.getByText('Numele taskului nu poate fi gol!');
  await expect(gresit).toBeHidden(); // trece: nu găsește nimic
  await expect(gresit).not.toBeAttached(); // dovada

  const corect = page.getByText('Numele task-ului nu poate fi gol!');
  await expect(corect).toBeAttached(); // apărarea
  await expect(corect).toBeHidden();
});

test('ghidul rapid intră în viewport după derulare', async ({ page }) => {
  const ghid = page.getByTitle('Ghid rapid');
  await expect(ghid).toBeVisible();

  await ghid.scrollIntoViewIfNeeded();
  await expect(ghid).toBeInViewport();
});
