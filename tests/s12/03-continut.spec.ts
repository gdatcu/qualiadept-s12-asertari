import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('rândul întreg vs. un fragment din rând', async ({ page }) => {
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'delectus aut autem' });

  await expect(rand).toContainText('delectus aut autem');
  await expect(rand).toHaveText('delectus aut autem Medie Șterge');
  await expect(rand).not.toHaveText('delectus aut autem');
});

test('cele 5 titluri, în ordinea de pe server', async ({ page }) => {
  const randuri = page.getByRole('listitem');

  await expect(randuri).toContainText([
    'delectus aut autem',
    'quis ut nam facilis et officia qui',
    'fugiat veniam minus',
    'et porro tempora',
    'laboriosam mollitia et enim quasi adipisci quia provident illum',
  ]);
  await expect(randuri).toHaveText([
    /delectus aut autem/,
    /quis ut nam facilis/,
    /fugiat veniam minus/,
    /et porro tempora/,
    /laboriosam mollitia/,
  ]);
});

test('eticheta Medie: textContent vs. innerText', async ({ page }) => {
  const eticheta = page.getByRole('listitem')
    .filter({ hasText: 'fugiat veniam minus' })
    .getByText('Medie', { exact: true });

  await expect(eticheta).toHaveText('Medie');
  await expect(eticheta).toHaveText('MEDIE', { ignoreCase: true });
  await expect(eticheta).toHaveText('MEDIE', { useInnerText: true });
});

test('toContainText cu array: submulțime în ordine', async ({ page }) => {
  const randuri = page.getByRole('listitem');

  await expect(randuri).toContainText(['delectus aut autem', 'laboriosam']);
  await expect(randuri).not.toContainText(['laboriosam', 'delectus']);
});

test('formularul revine la valorile implicite', async ({ page }) => {
  const nume = page.getByPlaceholder('validare login');
  const prioritate = page.getByLabel('Prioritate', { exact: true });
  await expect(prioritate).toHaveValue('medium');

  await nume.fill('Testare export PDF');
  await prioritate.selectOption('high');
  await expect(nume).toHaveValue(/export PDF/);
  await expect(prioritate).toHaveValue('high');

  await page.getByRole('button', { name: 'Salvează', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(6);
  await expect(nume).toHaveValue('');
  await expect(prioritate).toHaveValue('medium');
});

test('după salvare câmpul e gol și butonul blocat', async ({ page }) => {
  const nume = page.getByPlaceholder('validare login');
  const salveaza = page.getByRole('button', { name: 'Salvează', exact: true });

  await nume.fill('Verificare reset');
  await salveaza.click();
  const randNou = page.getByRole('listitem')
    .filter({ hasText: 'Verificare reset' });
  await expect(randNou).toBeVisible();

  await expect(nume).toHaveValue('');
  await expect(nume).toBeEmpty();
  await expect(salveaza).toBeDisabled();
});

test('numărătoarea crește la 6 după adăugare', async ({ page }) => {
  const randuri = page.getByRole('listitem');

  await page.getByPlaceholder('validare login').fill('Numărare rânduri');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  await expect(randuri).toHaveCount(6);
  await expect(randuri.filter({ hasText: 'Numărare rânduri' })).toHaveCount(1);
  await expect(randuri.filter({ hasText: 'Task inexistent' })).toHaveCount(0);
});

test('la pornire niciun task nu este bifat', async ({ page }) => {
  const bifate = page.getByRole('checkbox', { checked: true });
  await expect(bifate).toHaveCount(0);

  await page.getByLabel('Finalizat: et porro tempora').check();
  await expect(bifate).toHaveCount(1);
});

test('ștergerea scade numărătoarea la 4', async ({ page }) => {
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'fugiat veniam minus' });
  await expect(rand).toHaveCount(1);

  await rand.getByRole('button', { name: 'Șterge' }).click();
  await expect(rand).toHaveCount(0);
  await expect(page.getByRole('listitem')).toHaveCount(4);
});

test('linkul Raport: adresă, tab nou și eticheta bifei', async ({ page }) => {
  const raport = page.getByRole('link', { name: 'Raport' });
  await expect(raport).toHaveAttribute(
    'href',
    /raport\.html\?total=5&finalizate=0/,
  );
  await expect(raport).toHaveAttribute('target', '_blank');

  const bifa = page.getByRole('listitem')
    .filter({ hasText: 'delectus aut autem' })
    .getByRole('checkbox');
  await expect(bifa).toHaveAttribute(
    'aria-label',
    'Finalizat: delectus aut autem',
  );
});

test('task finalizat: clasa completed pe titlu', async ({ page }) => {
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'delectus aut autem' });
  const titlu = rand.getByText('delectus aut autem', { exact: true });
  await expect(titlu).toHaveClass('task-title');

  await rand.getByRole('checkbox').check();
  await expect(titlu).toHaveClass('task-title completed');
  await expect(titlu).toContainClass('completed');
  await expect(page.getByRole('link', { name: 'Raport' }))
    .toHaveAttribute('href', /finalizate=1/);
});

test('stilul vizual al unui task finalizat', async ({ page }) => {
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'et porro tempora' });
  const titlu = rand.getByText('et porro tempora', { exact: true });

  await rand.getByRole('checkbox').check();
  await expect(titlu).toHaveCSS('text-decoration-line', 'line-through');
  await expect(titlu).toHaveCSS('color', 'rgb(149, 165, 166)');
});

test('click pe titlu comută bifa, clasa și raportul', async ({ page }) => {
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'et porro tempora' });
  const titlu = rand.getByText('et porro tempora', { exact: true });
  const raport = page.getByRole('link', { name: 'Raport' });

  await titlu.click();
  await expect(rand.getByRole('checkbox')).toBeChecked();
  await expect(titlu).toContainClass('completed');
  await expect(raport).toHaveAttribute('href', /total=5&finalizate=1/);

  await titlu.click();
  await expect(rand.getByRole('checkbox')).not.toBeChecked();
});

test('rândul văzut de un cititor de ecran', async ({ page }) => {
  const rand = page.getByRole('listitem')
    .filter({ hasText: 'delectus aut autem' });
  const bifa = page.getByLabel('Finalizat: delectus aut autem');

  await expect(bifa).toHaveRole('checkbox');
  await expect(rand.getByRole('checkbox'))
    .toHaveAccessibleName('Finalizat: delectus aut autem');

  await expect(rand).toMatchAriaSnapshot(`
    - listitem:
      - checkbox "Finalizat: delectus aut autem"
      - button "Șterge"
  `);
});

test('task nou: nume accesibile construite din titlu', async ({ page }) => {
  await page.getByPlaceholder('validare login').fill('Audit accesibilitate');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();

  const rand = page.getByRole('listitem')
    .filter({ hasText: 'Audit accesibilitate' });
  await expect(rand.getByRole('checkbox'))
    .toHaveAccessibleName('Finalizat: Audit accesibilitate');
});

test('titlul și adresa paginii principale', async ({ page, baseURL }) => {
  await expect(page).toHaveTitle('QA Task Tracker Pro');
  await expect(page).toHaveTitle(/Task Tracker/);
  await expect(page).toHaveURL(`${baseURL}/`);
  await expect(page).not.toHaveURL(/raport\.html/);
});

test('după reload lista revine la 5 rânduri', async ({ page, baseURL }) => {
  const randuri = page.getByRole('listitem');
  await page.getByPlaceholder('validare login').fill('Task temporar');
  await page.getByRole('button', { name: 'Salvează', exact: true }).click();
  await expect(randuri).toHaveCount(6);

  await page.reload();
  await expect(page).toHaveURL(`${baseURL}/`);
  await expect(randuri).toHaveCount(5);
});
