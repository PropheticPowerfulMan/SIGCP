import { expect, test, type Page } from '@playwright/test';
import { fillDemoCredentials } from './demo-login';

async function signIn(page: Page, id: string) {
  await page.goto('./#/login');
  await page.getByTestId('demo-login-institution').selectOption(id);
  await fillDemoCredentials(page);
  await page.getByRole('button', { name: 'Ouvrir la démonstration' }).click();
  await expect(page.getByRole('button', { name: /Courriers enregistrés/ })).toBeVisible();
}

test('seule la remise explicite apparaît chez B, puis la réception unique est visible chez A', async ({ page: sender, context }) => {
  test.setTimeout(180_000);
  const recipient = await context.newPage();
  await signIn(sender, 'pilote-a');
  await signIn(recipient, 'partenaire-b');
  const subject = 'Calendrier de concertation avec le partenaire B';
  const internal = 'Observation interne réservée au seul registre émetteur';
  await sender.getByRole('button', { name: 'Nouveau courrier', exact: true }).click();
  const form = sender.getByRole('dialog', { name: 'Enregistrer un courrier fictif' });
  await form.getByRole('button', { name: 'Courrier sortant', exact: true }).click();
  await form.getByRole('combobox', { name: /^Choisir une institution destinataire/ }).selectOption({ label: 'Institution partenaire B' });
  await form.getByLabel(/Objet du courrier/).fill(subject);
  await form.getByLabel(/Observations/).fill(internal);
  await form.getByRole('button', { name: 'Enregistrer le courrier', exact: true }).click();
  const detail = sender.getByRole('dialog', { name: 'Fiche de correspondance' });
  const reference = await detail.locator('.detail-title .reference').innerText();
  for (const name of ['Passer à « Affecté »', 'Passer à « En traitement »', 'Passer à « En validation »', 'Valider le dossier']) {
    await detail.getByRole('button', { name, exact: true }).click();
  }
  await detail.getByRole('button', { name: 'Fermer la fenêtre' }).click();

  // First visit after validation must not make the user's outgoing item a seed scenario.
  await sender.getByRole('link', { name: 'Réseau institutionnel', exact: true }).click();
  await sender.getByRole('combobox', { name: 'Courrier sortant validé', exact: true }).selectOption({ label: reference + ' · ' + subject });
  await sender.getByRole('combobox', { name: 'Institution destinataire', exact: true }).selectOption('partenaire-b');
  await sender.getByRole('button', { name: 'Préparer le scénario', exact: true }).click();
  const exchange = sender.getByRole('dialog', { name: 'Échange fictif · ' + reference });
  await expect(exchange).toContainText('Les observations, agents et pièces restent dans votre espace.');
  const alert = recipient.getByRole('button', { name: /1 courrier à réceptionner/ });
  await expect(alert).toHaveCount(0);
  await exchange.getByRole('button', { name: 'Transmettre au partenaire' }).click();
  await expect(exchange).toContainText('En attente de réception');
  await expect(exchange.getByRole('button', { name: /Simuler la réception|Constater la réception/ })).toHaveCount(0);

  await expect(alert).toBeVisible();
  await recipient.setViewportSize({ width: 390, height: 844 });
  await alert.click();
  const inbox = recipient.getByRole('region', { name: 'Courriers à réceptionner' });
  await expect(inbox).toContainText(subject);
  await expect(inbox).toContainText(reference);
  await expect(inbox).not.toContainText(internal);
  expect(await inbox.evaluate(el => el.getBoundingClientRect().right <= innerWidth && el.scrollWidth <= el.clientWidth + 1)).toBeTruthy();
  await inbox.getByRole('button', { name: 'Enregistrer la réception' }).click();
  const copy = recipient.getByRole('dialog', { name: 'Fiche de correspondance' });
  await expect(copy.getByRole('heading', { name: subject })).toBeVisible();
  const receivedRef = await copy.locator('.detail-title .reference').innerText();
  expect(receivedRef).not.toBe(reference);
  await expect(copy).not.toContainText(internal);
  await copy.getByRole('button', { name: 'Fermer la fenêtre' }).click();
  await recipient.reload();
  await expect(recipient.locator('.network-module')).toBeVisible();
  await expect(inbox).toHaveCount(0);
  const saved = await recipient.evaluate(() => localStorage.getItem('sigcp:mail:partenaire-b') || '[]');
  expect(saved).not.toContain(internal);
  expect(JSON.parse(saved)).toHaveLength(25);
  expect(JSON.parse(saved).filter((m: { subject: string }) => m.subject === subject)).toHaveLength(1);
  await expect(exchange.locator('.delivery-receipt')).toContainText(receivedRef);
  await exchange.getByRole('button', { name: 'Constater la réception' }).click();
  await exchange.getByRole('button', { name: 'Confirmer l’accusé fictif' }).click();
  await expect(exchange.locator('dl dd').nth(2)).toContainText('Accusé confirmé');
  await sender.reload();
  await expect(sender.locator('.exchange-row').filter({ hasText: subject })).toContainText('Accusé confirmé');
});
