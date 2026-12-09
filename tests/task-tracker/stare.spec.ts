import { test, expect } from '@playwright/test';
import { inchidePromoAutomat } from '../helpers/chaos';

test.beforeEach(async ({ page }) => {
  await inchidePromoAutomat(page);
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('butonul Salvează urmează câmpul', async ({ page }) => {
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const salveaza = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const eroare = page.getByText('Numele task-ului nu poate fi gol!');

  await expect(input).toBeEmpty();
  await expect(salveaza).toBeDisabled();
  await expect(eroare).toBeHidden();
  await input.fill('Login cu parolă greșită');
  await expect(salveaza).toBeEnabled();
  await input.clear();
  await expect(eroare).toBeVisible();
  await expect(salveaza).toBeDisabled();
  await input.fill('A');
  await expect(eroare).toBeHidden();
});

test('bifa și clasa completed merg împreună', async ({ page }) => {
  const rand = page
    .getByRole('listitem')
    .filter({ hasText: 'fugiat veniam minus' });
  const bifa = rand.getByRole('checkbox');
  const titlu = rand.getByText('fugiat veniam minus');

  await expect(bifa).not.toBeChecked();
  await bifa.check();
  await expect(bifa).toBeChecked();
  await expect(titlu).toContainClass('completed');
  await expect(titlu).toHaveCSS('text-decoration-line', 'line-through');
  await titlu.click();
  await expect(bifa).not.toBeChecked();
  await expect(titlu).not.toContainClass('completed');
});

test('formularul revine la valorile implicite', async ({ page }) => {
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const prioritate = page.getByLabel('Prioritate', { exact: true });
  const salveaza = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const nume = 'Laborator S12 – resetare formular';

  await expect(prioritate).toHaveValue('medium');
  await input.fill(nume);
  await prioritate.selectOption('high');
  await salveaza.click();

  const rand = page.getByRole('listitem').filter({ hasText: nume });
  await expect(rand).toBeVisible();
  await expect(rand.getByText('Ridicată', { exact: true })).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(6);
  await expect(page.getByRole('listitem').last()).toContainText(nume);
  await expect(input).toHaveValue('');
  await expect(prioritate).toHaveValue('medium');
  await expect(salveaza).toBeDisabled();
});
