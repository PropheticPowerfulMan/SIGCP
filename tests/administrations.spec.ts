import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { fillDemoCredentials } from './demo-login';

async function login(page: Page, owner: 'pilote-a' | 'partenaire-b' | 'partenaire-c', count: number) {
  await page.getByRole('combobox', { name: 'Administration de démonstration' }).selectOption(owner);
  await fillDemoCredentials(page);
  await page.getByRole('button', { name: 'Ouvrir la démonstration' }).click();
  await expect(page.getByRole('button', { name: /Courriers enregistrés/ })).toContainText(String(count));
}

async function logout(page: Page) {
  await page.getByRole('button', { name: /Ouvrir le profil pilote/ }).click();
  await page.getByRole('button', { name: 'Fermer la session de démonstration' }).click();
  await expect(page.getByTestId('demo-login-email')).toHaveValue('');
}

async function exportCurrentRegister(page: Page) {
  await page.getByRole('link', {name:'Paramètres du pilote'}).click();
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('.settings-panel').getByRole('button', {name:'Exporter', exact:true}).click(),
  ]);
  return readFile((await file.path())!, 'utf8');
}

test('les registres, la recherche, les exports et la réinitialisation restent propres à chaque administration', async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto('./#/login');
  // Manual credentials must override the currently offered example (A).
  await page.getByTestId('demo-login-email').fill('agent@ipb.sigcp.test');
  await page.getByTestId('demo-login-password').fill('SIGCP-IPB-01');
  await page.getByTestId('demo-login-password').press('Enter');
  await expect(page.getByRole('button', {name:/Courriers enregistrés/})).toContainText('24');
  await page.getByRole('button', {name:'Nouveau courrier', exact:true}).click();
  const form = page.getByRole('dialog', {name:'Enregistrer un courrier fictif'});
  const owner = form.getByRole('combobox', {name:/Institution propriétaire du dossier/});
  await expect(owner).toHaveValue('partenaire-b');
  await expect(owner).toBeDisabled();
  const marker = 'Compte rendu régional IPB7789';
  await form.getByLabel('Objet du courrier', {exact:false}).fill(marker);
  await form.getByLabel('Expéditeur fictif', {exact:false}).fill('Bureau de recette');
  await form.getByRole('button', {name:'Enregistrer le courrier',exact:true}).click();
  await expect(page.getByRole('heading', {name:marker,exact:true})).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', {name:/Courriers enregistrés/})).toContainText('25');
  expect(await exportCurrentRegister(page)).toContain(marker);
  await logout(page);
  await login(page, 'pilote-a', 42);
  await page.getByRole('link', {name:/Courriers entrants/}).click();
  await page.getByRole('textbox', {name:'Rechercher dans le registre',exact:true}).fill('IPB7789');
  await expect(page.locator('tbody tr')).toHaveCount(0);
  expect(await exportCurrentRegister(page)).not.toContain(marker);
  await page.getByRole('button', {name:'Réinitialiser',exact:true}).click();
  const reset = page.getByRole('dialog', {name:'Réinitialiser la démonstration ?'});
  await expect(reset).toContainText('Institution pilote A');
  await reset.getByRole('button', {name:'Réinitialiser les dossiers'}).click();
  await logout(page);
  await login(page,'partenaire-c',12);
  expect(await exportCurrentRegister(page)).not.toContain(marker);
  await logout(page);
  await page.getByRole('combobox', {name:'Profil de démonstration'}).selectOption('Responsable du courrier');
  await login(page,'partenaire-b',25);
  await page.getByRole('link', {name:/Courriers entrants/}).click();
  await page.getByRole('textbox', {name:'Rechercher dans le registre',exact:true}).fill('IPB7789');
  await expect(page.locator('tbody .mail-title strong')).toHaveText(marker);
});
