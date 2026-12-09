import { test, expect } from '@playwright/test';

test.describe('pagina /alerts', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/alerts');
  });

  test('Confirm acceptat, apoi alerta Yes', async ({ page }) => {
    const mesaje: string[] = [];
    page.on('dialog', async (dialog) => {
      mesaje.push(dialog.message());
      await dialog.accept();
    });
    await page.getByRole('button', { name: 'Confirm', exact: true }).click();

    await expect
      .poll(() => mesaje)
      .toEqual(['Today is Friday.\nDo you agree?', 'Yes']);
  });

  test('Confirm refuzat, apoi alerta No', async ({ page }) => {
    const tipuri: string[] = [];
    const mesaje: string[] = [];
    page.on('dialog', async (dialog) => {
      tipuri.push(dialog.type());
      mesaje.push(dialog.message());
      if (dialog.type() === 'confirm') {
        await dialog.dismiss();
      } else {
        await dialog.accept();
      }
    });
    await page.getByRole('button', { name: 'Confirm', exact: true }).click();

    await expect.poll(() => tipuri).toEqual(['confirm', 'alert']);
    expect(mesaje).toEqual(['Today is Friday.\nDo you agree?', 'No']);
  });

  test('Prompt cu valoarea noastră', async ({ page }) => {
    const mesaje: string[] = [];
    const implicite: string[] = [];
    page.on('dialog', async (dialog) => {
      mesaje.push(dialog.message());
      if (dialog.type() === 'prompt') {
        implicite.push(dialog.defaultValue());
        await dialog.accept('dogs');
      } else {
        await dialog.accept();
      }
    });
    await page.getByRole('button', { name: 'Prompt', exact: true }).click();

    await expect.poll(() => mesaje).toHaveLength(2);
    expect(mesaje).toEqual([
      `Choose "cats" or 'dogs'.\nEnter your value:`,
      'User value: dogs',
    ]);
    expect(implicite).toEqual(['cats']);
  });
});

test.describe('pagina /frames', () => {
  test('butonul din cadrul interior', async ({ page }) => {
    await page.goto('/frames');
    const exterior = page.getByTitle('Outer Frame').contentFrame();
    const interior = exterior.getByTitle('Inner Frame').contentFrame();

    await expect(exterior.getByText('Outer Frame (Level 1)')).toBeVisible();
    await expect(interior.getByText('Inner Frame (Level 2)')).toBeVisible();
    await interior.getByRole('button', { name: 'Primary' }).click();
    await expect(interior.getByText('Button pressed: Primary')).toBeVisible();
    await expect(exterior.getByText('Button pressed: Primary')).toBeHidden();
  });
});

test('Prompt refuzat dă no answer', async ({ page }) => {
  await page.goto('/alerts');
  const mesaje: string[] = [];
  page.on('dialog', async (dialog) => {
    mesaje.push(dialog.message());
    if (dialog.type() === 'prompt') {
      await dialog.dismiss();
    } else {
      await dialog.accept();
    }
  });
  await page.getByRole('button', { name: 'Prompt', exact: true }).click();

  await expect.poll(() => mesaje).toHaveLength(2);
  expect(mesaje[1]).toBe('User value: no answer');
});
