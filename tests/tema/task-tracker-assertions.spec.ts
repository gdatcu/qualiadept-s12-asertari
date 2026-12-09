// Modulul 12 – Web-First Assertions: din „fotografii” în asertări
// Completează TODO-urile 2–11. Șterge toate TODO-urile înainte de Submit!
import { test, expect } from '@playwright/test';

test.describe('Task Tracker – Locatori semantici și filtrare (M11)', () => {
  test.beforeEach(async ({ page }) => {
    const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
    await page.addLocatorHandler(promo, async (buton) => {
      await buton.click();
    });
    await page.goto('/');
    // TODO 2: spinner ascuns și 5 rânduri, cu asertări care se reîncearcă
    expect(await page.getByRole('listitem').count()).toBe(5);
  });

  test('creează un task urgent cu locatori semantici', async ({ page }) => {
    const input = page.getByPlaceholder('ex: Testare validare login...');
    const prioritate = page.getByLabel('Prioritate', { exact: true });
    const salveaza = page.getByRole('button', {
      name: 'Salvează',
      exact: true,
    });

    // TODO 3: starea butonului și mesajul de eroare (text exact)
    expect(await salveaza.isDisabled()).toBe(true);
    await input.fill('Audit locatori semantici');
    await prioritate.selectOption('high');
    await salveaza.click();

    // TODO 4: rândul nou, eticheta Ridicată, formularul resetat, 6 rânduri
    const randNou = page
      .getByRole('listitem')
      .filter({ hasText: 'Audit locatori semantici' });
    expect(await randNou.isVisible()).toBe(true);
    expect(await input.inputValue()).toBe('');
  });

  test('bifează și debifează un task prin checkbox', async ({ page }) => {
    const rand = page
      .getByRole('listitem')
      .filter({ hasText: 'delectus aut autem' });
    const bifa = rand.getByRole('checkbox');

    // TODO 5: checkbox-ul și clasa completed pe titlu, în ambele sensuri
    await bifa.check();
    expect(await bifa.isChecked()).toBe(true);
    await bifa.uncheck();
    expect(await bifa.isChecked()).toBe(false);
  });

  // TODO 6: un test cu cel puțin două asertări soft și un mesaj personalizat
  // TODO 7: salvare fără rețea (context.setOffline) și alerta nativă
  // TODO 8: ghidul din iframe (Ghid rapid): Am înțeles și mesajul de stare
  // TODO 9: linkul Raport deschide un tab nou: adresa, titlul, Total: 5
  // TODO 10: minimum 5 teste cu titluri descriptive
  // TODO 11: nicio verificare care nu se reîncearcă (vezi politica din 1.3)
});
