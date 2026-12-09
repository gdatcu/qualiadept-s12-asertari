import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('locatorii paginii nu văd butonul din iframe', async ({ page }) => {
  const dinPagina = page.getByRole('button', { name: 'Am înțeles' });
  await expect(dinPagina).toHaveCount(0);

  const ghid = page.getByTitle('Ghid rapid').contentFrame();
  const dinCadru = ghid.getByRole('button', { name: 'Am înțeles' });
  await expect(dinCadru).toBeVisible();
});

test('titlul ghidului există doar în cadrul lui', async ({ page }) => {
  const titluGhid = { name: 'Ghid rapid', level: 1 };
  await expect(page.getByRole('heading', titluGhid)).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(2);

  const ghid = page.getByTitle('Ghid rapid').contentFrame();
  await expect(ghid.getByRole('heading', titluGhid)).toBeVisible();
});

test('Am înțeles afișează statusul și dezactivează butonul', async ({
  page,
}) => {
  const ghid = page.getByTitle('Ghid rapid').contentFrame();
  const buton = ghid.getByRole('button', { name: 'Am înțeles' });
  const status = ghid.getByRole('status');

  await expect(status).toBeHidden();
  await expect(buton).toBeEnabled();

  await buton.click();

  await expect(status).toHaveText('Ghid citit ✓');
  await expect(buton).toBeDisabled();
});

test('frameLocator cu selector și owner() pe iframe', async ({ page }) => {
  const cadru = page.frameLocator('[title="Ghid rapid"]');

  await expect(cadru.owner()).toBeVisible();
  await expect(cadru.owner()).toHaveAttribute('src', 'ghid.html');
  await expect(cadru.getByText('Scrie numele scenariului')).toBeVisible();
});

test('Raport deschide un tab nou cu totalul corect', async ({
  page,
  context,
}) => {
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Raport' }).click();
  const raport = await popupPromise;
  await raport.waitForLoadState();

  await expect(raport).toHaveURL(/raport\.html\?total=5&finalizate=0$/);
  await expect(raport).toHaveTitle('Raport – QA Task Tracker');
  await expect(
    raport.getByRole('heading', { name: 'Raport task-uri', level: 2 }),
  ).toBeVisible();
  await expect(raport.getByText('Total: 5')).toBeVisible();
  await expect(raport.getByText('Finalizate: 0')).toBeVisible();
  expect(context.pages()).toHaveLength(2);

  await raport.close();
  expect(context.pages()).toHaveLength(1);
  await expect(page).not.toHaveURL(/raport/);
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('raportul numără task-urile bifate', async ({ page }) => {
  await page.getByLabel('Finalizat: delectus aut autem').check();
  await page.getByLabel('Finalizat: fugiat veniam minus').check();
  const link = page.getByRole('link', { name: 'Raport' });
  await expect(link)
    .toHaveAttribute('href', 'raport.html?total=5&finalizate=2');

  const popupPromise = page.waitForEvent('popup');
  await link.click();
  const raport = await popupPromise;

  await expect(raport.getByText('Total: 5')).toBeVisible();
  await expect(raport.getByText('Finalizate: 2')).toBeVisible();
  await raport.close();
});

test('după o ștergere raportul arată 4 task-uri', async ({ page }) => {
  const randuri = page.getByRole('listitem');
  await randuri.filter({ hasText: 'et porro tempora' })
    .getByRole('button', { name: 'Șterge' }).click();
  await expect(randuri).toHaveCount(4);

  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Raport' }).click();
  const raport = await popupPromise;

  await expect(raport).toHaveURL(/raport\.html\?total=4&finalizate=0$/);
  await expect(raport.getByText('Total: 4')).toBeVisible();
  await raport.close();
});
