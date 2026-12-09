import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('Ex 1 – cartea de identitate a paginii', async ({ page }) => {
  const h1 = page.getByRole('heading', {
    level: 1,
    name: 'QA Task Tracker',
    exact: true,
  });
  const titluriH2 = page.getByRole('heading', { level: 2 });
  const spinner = page.getByText('Se încarcă datele de la server...');
  const salveaza = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const campNume = page.getByPlaceholder('ex: Testare validare login...');
  const eroare = page.getByText('Numele task-ului nu poate fi gol!');

  await expect.soft(page, 'Titlul documentului').toHaveTitle(
    'QA Task Tracker Pro',
  );
  await expect.soft(page, 'Pagina de start').toHaveURL(/\/(index\.html)?$/);
  await expect.soft(h1, 'Antetul aplicației').toBeVisible();
  await expect.soft(page.getByText('API Online')).toBeVisible();
  await expect.soft(titluriH2, 'Exact două secțiuni').toHaveCount(2);
  await expect.soft(spinner, 'Spinner-ul a dispărut').toBeHidden();
  await expect
    .soft(page.getByRole('listitem'), 'Cele 5 task-uri inițiale')
    .toHaveCount(5);
  await expect.soft(salveaza, 'Salvează pornește blocat').toBeDisabled();
  await expect.soft(campNume, 'Câmpul pornește gol').toBeEmpty();
  await expect.soft(eroare, 'Eroarea nu apare la pornire').toBeHidden();
});

test('Ex 2 – ciclul de viață al formularului', async ({ page }) => {
  const campNume = page.getByPlaceholder('ex: Testare validare login...');
  const prioritate = page.getByLabel('Prioritate', { exact: true });
  const salveaza = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const eroare = page.getByText('Numele task-ului nu poate fi gol!');

  await test.step('Text scris → buton activ', async () => {
    await campNume.fill('abc');
    await expect(salveaza).toBeEnabled();
    await expect(eroare).toBeHidden();
  });

  await test.step('Câmp golit → eroare și buton blocat', async () => {
    await campNume.fill('');
    await expect(eroare).toBeVisible();
    await expect(salveaza).toBeDisabled();
  });

  await test.step('Text nou → eroarea dispare', async () => {
    await campNume.fill('Testare resetare formular');
    await expect(eroare).toBeHidden();
    await expect(salveaza).toBeEnabled();
  });

  await test.step('Salvare → formularul revine la start', async () => {
    await prioritate.selectOption('high');
    await expect(prioritate).toHaveValue('high');
    await salveaza.click();

    await expect(page.getByRole('listitem')).toHaveCount(6);
    await expect(campNume).toHaveValue('');
    await expect(prioritate).toHaveValue('medium');
    await expect(salveaza).toBeDisabled();
    await expect(eroare).toBeHidden();
  });
});

test('Ex 3 – prioritatea și eticheta ei', async ({ page }) => {
  const nume = 'Audit securitate parole';
  await page.getByPlaceholder('ex: Testare validare login...').fill(nume);
  await page
    .getByLabel('Prioritate', { exact: true })
    .selectOption({ label: 'Ridicată' });
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  const rand = page.getByRole('listitem').filter({ hasText: nume });
  await expect(rand).toBeVisible();

  const eticheta = rand.getByText('Ridicată', { exact: true });
  await expect(eticheta).toHaveText('Ridicată');
  await expect(eticheta).toHaveText('RIDICATĂ', { useInnerText: true });
  await expect(rand).toHaveAttribute('data-priority', 'high');

  const randVechi = page
    .getByRole('listitem')
    .filter({ hasText: 'delectus aut autem' });
  await expect(randVechi.getByText('Medie', { exact: true })).toBeVisible();
  await expect(randVechi).toHaveAttribute('data-priority', 'medium');
});

test('Ex 4 – finalizarea a două task-uri', async ({ page }) => {
  const bifate = page.getByRole('checkbox', { checked: true });
  const raport = page.getByRole('link', { name: 'Raport' });

  await expect(bifate).toHaveCount(0);
  await expect(raport).toHaveAttribute(
    'href',
    'raport.html?total=5&finalizate=0',
  );

  for (const titlu of ['delectus aut autem', 'fugiat veniam minus']) {
    await page.getByRole('checkbox', { name: `Finalizat: ${titlu}` }).check();
    await expect(page.getByText(titlu, { exact: true })).toContainClass(
      'completed',
    );
  }

  const nebifat = page.getByText('et porro tempora', { exact: true });
  await expect(nebifat).not.toContainClass('completed');
  await expect(bifate).toHaveCount(2);
  await expect(raport).toHaveAttribute(
    'href',
    'raport.html?total=5&finalizate=2',
  );
});

test('Ex 5 – raportul deschis în tab nou', async ({ page, context }) => {
  await test.step('Refac starea din Ex 4', async () => {
    for (const titlu of ['delectus aut autem', 'fugiat veniam minus']) {
      const bifa = page.getByRole('checkbox', { name: `Finalizat: ${titlu}` });
      await bifa.check();
      await expect(bifa).toBeChecked();
    }
  });

  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Raport' }).click();
  const raport = await popupPromise;

  await expect(raport).toHaveTitle('Raport – QA Task Tracker');
  await expect(raport).toHaveURL(/raport\.html\?total=5&finalizate=2$/);
  await expect(
    raport.getByRole('heading', { name: 'Raport task-uri' }),
  ).toBeVisible();
  await expect(raport.getByText('Total: 5')).toBeVisible();
  await expect(raport.getByText('Finalizate: 2')).toBeVisible();
  expect(context.pages()).toHaveLength(2);

  await raport.close();
  expect(context.pages()).toHaveLength(1);
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(2);
});

test('Ex 6 – ghidul din iframe confirmă citirea', async ({ page }) => {
  const butonDinPagina = page.getByRole('button', { name: 'Am înțeles' });
  await expect(butonDinPagina).toHaveCount(0);

  const ghid = page.getByTitle('Ghid rapid').contentFrame();
  const confirma = ghid.getByRole('button', { name: 'Am înțeles' });
  const status = ghid.getByRole('status');

  await expect(
    ghid.getByRole('heading', { level: 1, name: 'Ghid rapid' }),
  ).toBeVisible();
  await expect(status).toBeHidden();
  await expect(confirma).toBeEnabled();

  await confirma.click();

  await expect(status).toBeVisible();
  await expect(status).toHaveText('Ghid citit ✓');
  await expect(confirma).toBeDisabled();

  await expect(page.getByRole('listitem')).toHaveCount(5);
  await expect(page.getByRole('link', { name: 'Raport' })).toHaveAttribute(
    'href',
    'raport.html?total=5&finalizate=0',
  );
});

import { verificaTask } from '../helpers/verifica-task';

test('Ex 7 – marea finală cu helperul verificaTask', async ({
  page,
  context,
}) => {
  const campNume = page.getByPlaceholder('ex: Testare validare login...');
  const prioritate = page.getByLabel('Prioritate', { exact: true });
  const salveaza = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const randuri = page.getByRole('listitem');
  const urgent = 'Verificare export CSV';
  const minor = 'Corectură text în subsol';

  await test.step('Adaug două task-uri noi', async () => {
    await campNume.fill(urgent);
    await prioritate.selectOption({ label: 'Ridicată' });
    await salveaza.click();
    await expect(randuri).toHaveCount(6);

    await campNume.fill(minor);
    await prioritate.selectOption({ label: 'Scăzută' });
    await salveaza.click();
    await expect(randuri).toHaveCount(7);
  });

  await test.step('Finalizez task-ul urgent', async () => {
    await page.getByRole('checkbox', { name: `Finalizat: ${urgent}` }).check();
  });

  await verificaTask(page, urgent, {
    prioritate: 'Ridicată',
    finalizat: true,
  });
  await verificaTask(page, minor, {
    prioritate: 'Scăzută',
    finalizat: false,
  });
  await verificaTask(page, 'delectus aut autem', {
    prioritate: 'Medie',
    finalizat: false,
  });

  await test.step('Raportul arată 7 și 1', async () => {
    const popupPromise = page.waitForEvent('popup');
    await page.getByRole('link', { name: 'Raport' }).click();
    const raport = await popupPromise;
    await expect(raport).toHaveURL(/total=7&finalizate=1$/);
    await expect(raport.getByText('Total: 7')).toBeVisible();
    await expect(raport.getByText('Finalizate: 1')).toBeVisible();
    await raport.close();
  });

  await test.step('Offline: ștergerea eșuează, rândul rămâne', async () => {
    const rand = randuri.filter({ hasText: minor });
    const sterge = rand.getByRole('button', { name: 'Șterge' });

    await context.setOffline(true);
    const dialogPromise = page.waitForEvent('dialog');
    await sterge.click();
    const dialog = await dialogPromise;
    expect(dialog.type()).toBe('alert');
    expect(dialog.message()).toBe('Eroare de rețea la ștergere!');
    await dialog.accept();

    await expect(sterge).toHaveText('Șterge');
    await expect(sterge).toBeEnabled();
    await expect(rand).toHaveCSS('opacity', '1');
    await expect(randuri).toHaveCount(7);
    await context.setOffline(false);
  });

  await verificaTask(page, minor, {
    prioritate: 'Scăzută',
    finalizat: false,
  });
});
