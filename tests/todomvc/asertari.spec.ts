import { test, expect, type Page } from '@playwright/test';

const SARCINI = ['Cumpără lapte', 'Scrie raportul', 'Sună la bancă'];

async function adaugaSarcini(page: Page, sarcini: string[]) {
  const input = page.getByPlaceholder('What needs to be done?');
  for (const sarcina of sarcini) {
    await input.fill(sarcina);
    await input.press('Enter');
  }
}

test.beforeEach(async ({ page }) => {
  await page.goto('./');
  await adaugaSarcini(page, SARCINI);
  await expect(page.getByTestId('todo-item')).toHaveCount(3);
});

test('sarcinile apar în ordinea adăugării', async ({ page }) => {
  await expect(page.getByTestId('todo-title')).toHaveText(SARCINI);
  await expect(page.getByTestId('todo-count')).toHaveText('3 items left');
});

test('bifarea adaugă clasa completed', async ({ page }) => {
  const rand = page
    .getByTestId('todo-item')
    .filter({ hasText: 'Scrie raportul' });

  await rand.getByRole('checkbox').check();
  await expect(rand).toHaveClass(/completed/);
  await expect(page.getByTestId('todo-count')).toHaveText('2 items left');
  await rand.getByRole('checkbox').uncheck();
  await expect(rand).not.toHaveClass(/completed/);
});

test('filtrele schimbă adresa și lista', async ({ page }) => {
  await page
    .getByTestId('todo-item')
    .filter({ hasText: 'Cumpără lapte' })
    .getByRole('checkbox')
    .check();

  await page.getByRole('link', { name: 'Completed', exact: true }).click();
  await expect(page).toHaveURL(/#\/completed$/);
  await expect(page.getByTestId('todo-title')).toHaveText(['Cumpără lapte']);

  await page.getByRole('link', { name: 'Active', exact: true }).click();
  await expect(page).toHaveURL(/#\/active$/);
  await expect(page.getByTestId('todo-item')).toHaveCount(2);

  await page.getByRole('link', { name: 'All', exact: true }).click();
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.getByTestId('todo-item')).toHaveCount(3);
});

test('Clear completed păstrează doar active', async ({ page }) => {
  await page
    .getByTestId('todo-item')
    .filter({ hasText: 'Sună la bancă' })
    .getByRole('checkbox')
    .check();
  await page.getByRole('button', { name: 'Clear completed' }).click();

  await expect(page.getByTestId('todo-item')).toHaveCount(2);
  await expect(page.getByTestId('todo-title')).toHaveText([
    'Cumpără lapte',
    'Scrie raportul',
  ]);
});

test('contorul trece la singular', async ({ page }) => {
  const elemente = page.getByTestId('todo-item');
  for (const sarcina of ['Cumpără lapte', 'Sună la bancă']) {
    await elemente
      .filter({ hasText: sarcina })
      .getByRole('checkbox')
      .check();
  }
  await expect(page.getByTestId('todo-count')).toHaveText('1 item left');

  await page.getByRole('link', { name: 'Active', exact: true }).click();
  await expect(page.getByTestId('todo-title')).toHaveText([
    'Scrie raportul',
  ]);
});
