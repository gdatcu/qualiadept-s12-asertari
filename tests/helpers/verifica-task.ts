import { test, expect, type Page } from '@playwright/test';

export type Prioritate = 'Scăzută' | 'Medie' | 'Ridicată';

export interface StareTask {
  prioritate: Prioritate;
  finalizat: boolean;
}

const VALOARE_PRIORITATE: Record<Prioritate, 'low' | 'medium' | 'high'> = {
  Scăzută: 'low',
  Medie: 'medium',
  Ridicată: 'high',
};

export async function verificaTask(
  page: Page,
  nume: string,
  stare: StareTask,
): Promise<void> {
  await test.step(`Verific task-ul „${nume}”`, async () => {
    const rand = page.getByRole('listitem').filter({ hasText: nume });
    const eticheta = rand.getByText(stare.prioritate, { exact: true });
    const bifa = rand.getByRole('checkbox', { name: `Finalizat: ${nume}` });
    const titlu = rand.getByText(nume, { exact: true });

    await expect(rand, `Rândul „${nume}” există`).toBeVisible();
    await expect(eticheta, 'Eticheta de prioritate').toBeVisible();
    await expect(rand).toHaveAttribute(
      'data-priority',
      VALOARE_PRIORITATE[stare.prioritate],
    );
    await expect(bifa).toBeChecked({ checked: stare.finalizat });

    if (stare.finalizat) {
      await expect(titlu).toContainClass('completed');
    } else {
      await expect(titlu).not.toContainClass('completed');
    }
  });
}
