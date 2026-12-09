import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('mesajul de eroare are textul exact și dispare', async ({ page }) => {
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const eroare = page.getByText('Numele task-ului nu poate fi gol!');
  const salveaza = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });

  await input.fill('A');
  await input.clear();
  await expect(eroare).toBeVisible();
  await expect(eroare).toHaveText('Numele task-ului nu poate fi gol!');
  await expect(salveaza).toBeDisabled();

  await input.fill('B');
  await expect(eroare).toBeHidden();
  await expect(salveaza).toBeEnabled();
});

test('click pe titlu bifează task-ul și îl tăiază', async ({ page }) => {
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'fugiat veniam minus' });
  const titlu = rand.getByText('fugiat veniam minus');
  const checkbox = rand.getByRole('checkbox');

  await expect(checkbox).not.toBeChecked();
  await titlu.click();
  await expect(checkbox).toBeChecked();
  await expect(titlu).toHaveClass(/completed/);

  await titlu.click();
  await expect(checkbox).not.toBeChecked();
  await expect(titlu).not.toHaveClass(/completed/);
});

test('linkul Raport se actualizează la bifare', async ({ page }) => {
  const raport = page.getByRole('link', { name: 'Raport' });
  const checkbox = page.getByRole('checkbox', {
    name: 'Finalizat: delectus aut autem',
  });

  await expect(raport, 'la pornire: 0 finalizate')
    .toHaveAttribute('href', 'raport.html?total=5&finalizate=0');
  await checkbox.check();
  await expect(raport, 'după bifare: 1 finalizat')
    .toHaveAttribute('href', 'raport.html?total=5&finalizate=1');
  await checkbox.uncheck();
  await expect(raport, 'după debifare: înapoi la 0')
    .toHaveAttribute('href', 'raport.html?total=5&finalizate=0');
});
