import type { Page } from '@playwright/test';

export async function fillDemoCredentials(page: Page) {
  await page.getByRole('button', { name: 'Utiliser les identifiants de démonstration', exact: true }).click();
}
