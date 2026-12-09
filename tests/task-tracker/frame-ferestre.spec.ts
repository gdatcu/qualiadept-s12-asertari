import { test, expect } from '@playwright/test';
import { inchidePromoAutomat } from '../helpers/chaos';

test.beforeEach(async ({ page }) => {
  await inchidePromoAutomat(page);
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('ghidul din iframe confirmă citirea', async ({ page }) => {
  const ghid = page.getByTitle('Ghid rapid').contentFrame();
  const amInteles = ghid.getByRole('button', { name: 'Am înțeles' });
  const stare = ghid.getByRole('status');

  await expect(ghid.getByRole('heading', { level: 1 })).toHaveText(
    'Ghid rapid',
  );
  await expect(stare).toBeHidden();
  await amInteles.click();
  await expect(stare).toBeVisible();
  await expect(stare).toHaveText('Ghid citit ✓');
  await expect(amInteles).toBeDisabled();
});

test('pagina principală nu vede în iframe', async ({ page }) => {
  const buton = { name: 'Am înțeles' };
  const ghid = page.getByTitle('Ghid rapid').contentFrame();

  await expect(page.getByTitle('Ghid rapid')).toBeVisible();
  await expect(page.getByRole('button', buton)).toHaveCount(0);
  await expect(ghid.getByRole('button', buton)).toHaveCount(1);
});

test('raportul din tab nou arată starea curentă', async ({ page }) => {
  const linkRaport = page.getByRole('link', { name: 'Raport' });
  await page
    .getByRole('checkbox', { name: 'Finalizat: et porro tempora' })
    .check();
  await expect(linkRaport).toHaveAttribute('href', /finalizate=1$/);

  const popupPromise = page.waitForEvent('popup');
  await linkRaport.click();
  const raport = await popupPromise;

  await expect(raport).toHaveURL(/raport\.html\?total=5&finalizate=1$/);
  await expect(raport).toHaveTitle('Raport – QA Task Tracker');
  await expect(
    raport.getByRole('heading', { name: 'Raport task-uri' }),
  ).toBeVisible();
  await expect(raport.getByText('Total: 5')).toBeVisible();
  await expect(raport.getByText('Finalizate: 1')).toBeVisible();
  await raport.close();
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('ghidul are cele două paragrafe', async ({ page }) => {
  const ghid = page.getByTitle('Ghid rapid').contentFrame();

  await expect(ghid.getByText(/^Scrie numele scenariului/)).toBeVisible();
  await expect(ghid.getByText(/^Butonul Raport deschide/)).toBeVisible();
});
