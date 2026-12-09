import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('mesajul de eroare apare și dispare la tastare', async ({ page }) => {
  const camp = page.getByPlaceholder('ex: Testare validare login...');
  const eroare = page.getByText('Numele task-ului nu poate fi gol!');

  await expect(eroare).toBeAttached(); // există în DOM...
  await expect(eroare).toBeHidden(); // ...dar are display: none

  await camp.fill('Login');
  await camp.fill('');
  await expect(eroare).toBeVisible();

  await camp.fill('Login valid');
  await expect(eroare).toBeHidden();
});

test('spinner-ul rămâne în DOM, dar ascuns', async ({ page }) => {
  const spinner = page.getByText('Se încarcă datele de la server...');
  await expect(spinner).toBeAttached();
  await expect(spinner).toBeHidden();
});

test('titlul aplicației este în viewport la pornire', async ({ page }) => {
  const titlu = page.getByRole('heading', { name: 'QA Task Tracker' });
  await expect(titlu).toBeVisible();
  await expect(titlu).toBeInViewport();
});

test('rândul șters este scos complet din DOM', async ({ page }) => {
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'et porro tempora' });
  await expect(rand).toBeVisible();

  await rand.getByRole('button', { name: 'Șterge' }).click();

  await expect(rand).not.toBeAttached();
  await expect(page.getByRole('listitem')).toHaveCount(4);
});

test('toBeHidden și not.toBeAttached spun lucruri diferite', async ({
  page,
}) => {
  const eroare = page.getByText('Numele task-ului nu poate fi gol!');
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'et porro tempora' });

  await rand.getByRole('button', { name: 'Șterge' }).click();
  await expect(rand).not.toBeAttached();

  await expect(rand).toBeHidden(); // trece: nu există
  await expect(eroare).toBeHidden(); // trece: există, dar e ascuns
  await expect(eroare).toBeAttached(); // eroarea e încă în DOM
});

test('ciclul complet al butonului Salvează', async ({ page }) => {
  const camp = page.getByPlaceholder('ex: Testare validare login...');
  const salveaza = page.getByRole('button', {
    name: 'Salvează', exact: true,
  });

  await expect(salveaza).toBeDisabled(); // la pornire
  await camp.fill('Validare parolă');
  await expect(salveaza).toBeEnabled(); // după text

  await salveaza.click();
  await expect(page.getByRole('listitem')).toHaveCount(6);
  await expect(page.getByRole('listitem')
    .filter({ hasText: 'Validare parolă' })).toBeVisible();
  await expect(salveaza).toBeDisabled(); // după salvare
});

test('câmpul este editabil, iar selectul este activ', async ({ page }) => {
  const camp = page.getByPlaceholder('ex: Testare validare login...');
  const prioritate = page.getByLabel('Prioritate', { exact: true });

  await expect(camp).toBeEditable();
  await expect(prioritate).toBeEnabled();
  await expect(prioritate).toHaveValue('medium');

  await prioritate.selectOption('high');
  await expect(prioritate).toHaveValue('high');
});

test('doar spații: butonul rămâne dezactivat, apare eroarea', async ({
  page,
}) => {
  const camp = page.getByPlaceholder('ex: Testare validare login...');
  const salveaza = page.getByRole('button', {
    name: 'Salvează', exact: true,
  });

  await camp.fill('   ');
  await expect(page.getByText('Numele task-ului nu poate fi gol!'))
    .toBeVisible();
  await expect(salveaza).toBeDisabled();
  await expect(camp).toHaveValue('   ');
});

test('bifarea și debifarea unui task', async ({ page }) => {
  const bifa = page.getByRole('checkbox', {
    name: 'Finalizat: fugiat veniam minus',
  });

  await expect(bifa).not.toBeChecked();
  await bifa.check();
  await expect(bifa).toBeChecked();
  await bifa.uncheck();
  await expect(bifa).toBeChecked({ checked: false });
});

test('Tab mută focusul de la câmp la prioritate', async ({ page }) => {
  const camp = page.getByPlaceholder('ex: Testare validare login...');
  const prioritate = page.getByLabel('Prioritate', { exact: true });

  await camp.click();
  await expect(camp).toBeFocused();

  await camp.press('Tab');
  await expect(prioritate).toBeFocused();
  await expect(camp).not.toBeFocused();
});

test('câmpul de nume e gol la pornire și după salvare', async ({ page }) => {
  const camp = page.getByPlaceholder('ex: Testare validare login...');

  await expect(camp).toBeEmpty();
  await camp.fill('Câmp gol după salvare');
  await expect(camp).not.toBeEmpty();

  await page.getByRole('button', { name: 'Salvează', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(6);
  await expect(camp).toBeEmpty();
  await expect(page.getByLabel('Prioritate', { exact: true }))
    .toHaveValue('medium');
});

test('butonul dezactivat este sărit la navigarea cu Tab', async ({
  page,
}) => {
  const camp = page.getByPlaceholder('ex: Testare validare login...');
  const prioritate = page.getByLabel('Prioritate', { exact: true });
  const salveaza = page.getByRole('button', {
    name: 'Salvează', exact: true,
  });

  await camp.press('Tab');
  await prioritate.press('Tab');
  await expect(page.getByRole('link', { name: 'Raport' })).toBeFocused();

  await camp.fill('Navigare cu tastatura');
  await camp.press('Tab');
  await prioritate.press('Tab');
  await expect(salveaza).toBeFocused();
});
