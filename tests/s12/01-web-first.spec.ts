import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('după reload, asertările așteaptă datele de la server', async ({
  page,
}) => {
  const spinner = page.getByTestId('loading-spinner');
  const randuri = page.getByRole('listitem');
  const primul = randuri.filter({ hasText: 'delectus aut autem' });

  await page.reload();
  // Spinner-ul e vizibil până răspunde GET-ul: asertarea reîncearcă
  await expect(spinner).toBeHidden();
  await expect(randuri).toHaveCount(5);
  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'Adaugă un Scenariu Nou',
    'Scenarii de Testare (Live)',
  ]);
  await expect(primul).toContainText('Medie');
});

test('după salvare, formularul revine la starea inițială', async ({
  page,
}) => {
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const prioritate = page.getByLabel('Prioritate', { exact: true });
  const salveaza = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const randuri = page.getByRole('listitem');
  const randNou = randuri.filter({ hasText: 'Verific resetarea' });

  await expect(salveaza).toBeDisabled();
  await input.fill('Verific resetarea formularului');
  await prioritate.selectOption('high');
  await expect(salveaza).toBeEnabled();
  await salveaza.click();

  await expect(randuri).toHaveCount(6);
  await expect(randNou).toContainText('Ridicată');
  await expect(input).toHaveValue('');
  await expect(prioritate).toHaveValue('medium');
  await expect(salveaza).toBeDisabled();
});

test('checklist-ul formularului la pornire, cu asertări soft', async ({
  page,
}) => {
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const prioritate = page.getByLabel('Prioritate', { exact: true });
  const salveaza = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const eroare = page.getByText('Numele task-ului nu poate fi gol!');

  // Precondiție: hard (formularul trebuie să fie pe ecran)
  await expect(input, 'formularul este afișat').toBeVisible();

  await expect.soft(input, 'câmpul pentru nume este gol').toBeEmpty();
  await expect
    .soft(prioritate, 'prioritatea implicită este Medie')
    .toHaveValue('medium');
  await expect
    .soft(salveaza, 'Salvează este dezactivat fără nume')
    .toBeDisabled();
  await expect
    .soft(eroare, 'eroarea nu apare înainte de a scrie')
    .not.toBeVisible();
});

const API = 'https://jsonplaceholder.typicode.com/todos';

test('expect.poll pe API-ul public folosit de aplicație', async ({
  request,
}) => {
  await expect
    .poll(
      async () => {
        const raspuns = await request.get(`${API}?_limit=5`);
        return raspuns.status();
      },
      { message: 'API-ul răspunde cu 200', timeout: 10_000 },
    )
    .toBe(200);
});

test('toPass reîncearcă un bloc întreg de verificări', async ({
  request,
}) => {
  await expect(async () => {
    const raspuns = await request.get(`${API}/1`);
    expect(raspuns.status()).toBe(200);
    const corp = await raspuns.json();
    expect(corp.title).toBe('delectus aut autem');
  }).toPass({ timeout: 10_000 });
});
