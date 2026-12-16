import { expect, test, type Page } from '@playwright/test';
import { fillDemoCredentials } from './demo-login';

const owners = {
  'pilote-a': 'Institution pilote A',
  'partenaire-b': 'Institution partenaire B',
} as const;

async function enter(page: Page, id: keyof typeof owners) {
  await expect(page.getByTestId('demo-login-institution')).toHaveValue(id);
  await expect(page.getByTestId('demo-login-email')).toHaveValue('');
  await expect(page.getByTestId('demo-login-password')).toHaveValue('');
  await fillDemoCredentials(page);
  await page.getByRole('button', { name: 'Ouvrir la démonstration', exact: true }).click();
  await expect(page.locator('.app')).toHaveAttribute('data-institution', id);
  await expect(page.getByRole('button', { name: /Courriers enregistrés/ })).toContainText(id === 'pilote-a' ? '42' : '24');
}

async function switchTo(page: Page, id: keyof typeof owners) {
  await page.locator('.switch-launch').click();
  await page.locator('.switch-choice').filter({ hasText: owners[id] }).click();
  await enter(page, id);
}

async function compose(page: Page) {
  await page.getByRole('button', { name: 'Nouveau courrier', exact: true }).click();
  const form = page.getByRole('dialog', { name: 'Enregistrer un courrier fictif', exact: true });
  await expect(form).toBeVisible();
  return form;
}

test('le brouillon suit son administration, résiste au rechargement et disparaît après enregistrement', async ({ page }) => {
  test.setTimeout(180_000);
  const subject = 'Brouillon confidentiel fictif IPA 78142';
  const sender = 'Bureau fictif des archives';
  await page.goto('./#/login');
  await enter(page, 'pilote-a');
  const form = await compose(page);
  const title = form.getByLabel('Objet du courrier', { exact: false });
  const from = form.getByLabel('Expéditeur fictif', { exact: false });
  const resume = form.getByRole('button', { name: 'Reprendre', exact: true });
  const close = form.getByRole('button', { name: 'Fermer la fenêtre', exact: true });
  await title.fill(subject);
  await from.fill(sender);
  await expect(form.getByRole('status')).toContainText('Brouillon enregistré dans cet onglet');
  await close.click();

  await switchTo(page, 'partenaire-b');
  await compose(page);
  await expect(title).toHaveValue('');
  await expect(from).toHaveValue('');
  await expect(resume).toHaveCount(0);
  await expect(form).not.toContainText(subject);
  await close.click();

  await switchTo(page, 'pilote-a');
  await compose(page);
  await expect(form).toContainText(subject);
  await expect(title).toHaveCount(0);
  await resume.click();
  await expect(title).toHaveValue(subject);
  await expect(from).toHaveValue(sender);
  const notes = form.getByLabel('Observations', { exact: true });
  await notes.fill('Dernière modification avant rechargement');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await compose(page);
  await resume.click();
  await expect(title).toHaveValue(subject);
  await expect(notes).toHaveValue('Dernière modification avant rechargement');
  await form.getByRole('button', { name: 'Enregistrer le courrier', exact: true }).click();
  const detail = page.getByRole('dialog', { name: 'Fiche de correspondance', exact: true });
  await expect(detail.getByRole('heading', { name: subject, exact: true })).toBeVisible();
  await detail.getByRole('button', { name: 'Fermer la fenêtre', exact: true }).click();
  await compose(page);
  await expect(title).toHaveValue('');
  await expect(resume).toHaveCount(0);
});

test('une réinitialisation en attente ne peut pas effacer le courrier créé depuis un autre onglet', async ({ page, context }) => {
  test.setTimeout(180_000);
  await page.goto('./#/login');
  await enter(page, 'pilote-a');
  await page.getByRole('link', { name: 'Paramètres du pilote' }).click();
  await page.getByRole('button', { name: 'Réinitialiser', exact: true }).click();
  const reset = page.getByRole('dialog', { name: 'Réinitialiser la démonstration ?', exact: true });
  await expect(reset).toContainText(owners['pilote-a']);

  const second = await context.newPage();
  const subject = 'Registre commun IPA 90417';
  try {
    await second.goto('./#/login');
    await enter(second, 'pilote-a');
    const form = await compose(second);
    await form.getByLabel('Objet du courrier', { exact: false }).fill(subject);
    await form.getByLabel('Expéditeur fictif', { exact: false }).fill('Deuxième bureau de démonstration');
    await form.getByRole('button', { name: 'Enregistrer le courrier', exact: true }).click();
    await expect(second.getByRole('heading', { name: subject, exact: true })).toBeVisible();
    await page.bringToFront();
    await reset.getByRole('button', { name: 'Réinitialiser les dossiers', exact: true }).click();
    const warning = page.locator('.registry-update');
    await expect(warning).toBeVisible();
    await expect(warning).toContainText('Réinitialisation annulée. Un autre onglet a modifié');
  } finally {
    await second.close();
  }
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('link', { name: 'Vue d’ensemble', exact: true }).click();
  await expect(page.getByRole('button', { name: /Courriers enregistrés/ })).toContainText('43');
  await page.getByRole('link', { name: /Courriers entrants/ }).click();
  await page.getByRole('textbox', { name: 'Rechercher dans le registre', exact: true }).fill('90417');
  await expect(page.locator('tbody .mail-title strong')).toHaveText(subject);
});
