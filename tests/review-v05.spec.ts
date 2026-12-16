import { fillDemoCredentials } from './demo-login';
import { test, expect, type Locator, type Page } from '@playwright/test';

type StoredMail = { id: string; ref: string; subject: string; kind: string; status: string; institutionId: string; replyToId?: string; history: unknown[] };

async function enterDemo(page: Page) {
  await page.goto('./#/login', { waitUntil: 'domcontentloaded' });
  await fillDemoCredentials(page);
  await page.getByRole('button', { name: 'Ouvrir la démonstration', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Vue d’ensemble');
}

async function storedMail(page: Page): Promise<StoredMail[]> {
  return page.evaluate(() => JSON.parse(localStorage.getItem('imperium-demo-v2') || '[]'));
}

async function createIncoming(page: Page, subject: string) {
  await page.getByRole('button', { name: 'Nouveau courrier', exact: true }).click();
  const form = page.getByRole('dialog', { name: 'Enregistrer un courrier fictif', exact: true });
  await form.getByRole('textbox', { name: /Objet du courrier/ }).fill(subject);
  await form.getByRole('textbox', { name: /Expéditeur fictif/ }).fill('Institution partenaire B');
  await form.getByRole('textbox', { name: /Destinataire fictif/ }).fill('Bureau pilote de coordination A');
  await form.getByRole('button', { name: 'Enregistrer le courrier', exact: true }).click();
  const detail = page.getByRole('dialog', { name: 'Fiche de correspondance', exact: true });
  await expect(detail.getByRole('heading', { name: subject, exact: true })).toBeVisible();
  const reference = await detail.locator('.detail-title .reference').innerText();
  return { detail, reference };
}

async function findByReference(page: Page, reference: string) {
  await page.getByRole('button', { name: 'Ouvrir la recherche globale', exact: true }).click();
  const search = page.getByRole('dialog', { name: 'Recherche globale', exact: true });
  await search.getByRole('searchbox', { name: 'Rechercher dans tous les courriers', exact: true }).fill(reference);
  await search.locator('.global-search-result').filter({ hasText: reference }).first().click();
  const detail = page.getByRole('dialog', { name: 'Fiche de correspondance', exact: true });
  await expect(detail.locator('.detail-title .reference')).toHaveText(reference);
  return detail;
}

async function closeDetail(detail: Locator) {
  await detail.getByRole('button', { name: 'Fermer la fenêtre', exact: true }).click();
  await expect(detail).toHaveCount(0);
}

test('une réponse conserve son origine et permet le retour entre les deux fiches après rechargement', async ({ page }) => {
  await enterDemo(page);
  const subject = 'Demande fictive préparée pour un échange de réponses liées';
  const { detail, reference: originalRef } = await createIncoming(page, subject);
  const originalBefore = (await storedMail(page)).find(mail => mail.ref === originalRef)!;

  await detail.getByRole('button', { name: 'Préparer une réponse', exact: true }).click();
  const form = page.getByRole('dialog', { name: 'Enregistrer un courrier fictif', exact: true });
  await expect(form.getByRole('region', { name: 'Courrier d’origine de la réponse', exact: true })).toContainText(originalRef);
  await expect(form.getByRole('button', { name: 'Courrier sortant', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(form.getByRole('textbox', { name: /Expéditeur fictif/ })).toHaveValue('Bureau pilote de coordination A');
  await expect(form.getByRole('textbox', { name: /Destinataire fictif/ })).toHaveValue('Institution partenaire B');
  await expect(form.getByRole('combobox', { name: /Institution propriétaire du dossier/ })).toHaveValue(originalBefore.institutionId);
  await expect(form.getByRole('textbox', { name: /Objet du courrier/ })).toHaveValue('Réponse : ' + subject);
  await form.getByRole('button', { name: 'Enregistrer le courrier', exact: true }).click();
  await expect(detail.getByRole('heading', { name: 'Réponse : ' + subject, exact: true })).toBeVisible();
  const replyRef = await detail.locator('.detail-title .reference').innerText();
  await expect(detail.getByRole('region', { name: 'Courriers liés', exact: true })).toContainText('Courrier d’origine');
  const stored = await storedMail(page);
  expect(stored).toHaveLength(44);
  expect(stored.find(mail => mail.ref === replyRef)?.replyToId).toBe(originalBefore.id);
  expect(stored.find(mail => mail.id === originalBefore.id)).toEqual(originalBefore);

  await detail.getByRole('button', { name: `Ouvrir le courrier d’origine ${originalRef}`, exact: false }).click();
  await expect(detail.locator('.detail-title .reference')).toHaveText(originalRef);
  await expect(detail.getByRole('region', { name: 'Courriers liés', exact: true })).toContainText('Réponses préparées');
  await detail.getByRole('button', { name: `Ouvrir la réponse ${replyRef}`, exact: false }).click();
  await expect(detail.locator('.detail-title .reference')).toHaveText(replyRef);
  await closeDetail(detail);
  await page.reload({ waitUntil: 'domcontentloaded' });
  const persistedReply = await findByReference(page, replyRef);
  await persistedReply.getByRole('button', { name: `Ouvrir le courrier d’origine ${originalRef}`, exact: false }).click();
  await expect(persistedReply.locator('.detail-title .reference')).toHaveText(originalRef);
  await expect(persistedReply.getByRole('button', { name: `Ouvrir la réponse ${replyRef}`, exact: false })).toBeVisible();
});

test.describe('réponse sur téléphone', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('préparer puis annuler une réponse longue laisse le courrier archivé intact', async ({ page }) => {
    test.setTimeout(120_000);
    await enterDemo(page);
    const subject = ('Courrier fictif pour vérifier une longue référence documentaire sur téléphone. '.repeat(3)).slice(0, 179) + 'x';
    const { detail, reference } = await createIncoming(page, subject);
    for (const name of ['Passer à « Affecté »', 'Passer à « En traitement »', 'Passer à « En validation »', 'Valider le dossier', 'Archiver le dossier']) {
      await detail.getByRole('button', { name, exact: true }).tap();
    }
    await expect(detail.locator('.detail-badges')).toContainText('Archivé');
    const before = (await storedMail(page)).find(mail => mail.ref === reference)!;
    await detail.getByRole('button', { name: 'Préparer une réponse', exact: true }).tap();
    const form = page.getByRole('dialog', { name: 'Enregistrer un courrier fictif', exact: true });
    await expect(form.getByRole('region', { name: 'Courrier d’origine de la réponse', exact: true })).toContainText(reference);
    const responseSubject = await form.getByRole('textbox', { name: /Objet du courrier/ }).inputValue();
    expect(responseSubject).toMatch(/^Réponse : /);
    expect(responseSubject.length).toBeLessThanOrEqual(180);
    expect(responseSubject).toContain('Courrier fictif');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
    await form.getByRole('button', { name: 'Annuler', exact: true }).tap();
    await expect(form).toHaveCount(0);
    const after = await storedMail(page);
    expect(after).toHaveLength(43);
    expect(after.find(mail => mail.ref === reference)).toEqual(before);
    if (await detail.count()) await closeDetail(detail);
    const original = await findByReference(page, reference);
    await expect(original.locator('.detail-badges')).toContainText('Archivé');
    await expect(original.getByRole('button', { name: 'Préparer une réponse', exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
  });
});

test('un registre corrompu laisse le réseau en consultation seule sans écrire de scénario', async ({ page }) => {
  const damagedRegister = '{registre fictif volontairement invalide';
  await page.addInitScript(raw => {
    if (!sessionStorage.getItem('v05-corrupted-register')) {
      localStorage.setItem('imperium-demo-v2', raw);
      localStorage.removeItem('imperium-exchanges-v2');
      sessionStorage.setItem('v05-corrupted-register', '1');
    }
  }, damagedRegister);
  await enterDemo(page);
  await expect(page.getByRole('alert')).toContainText(/stockage|endommag|illisible|JSON|invalide|registre/i);
  await expect(page.getByRole('button', { name: 'Nouveau courrier', exact: true })).toBeDisabled();
  await page.getByRole('link', { name: 'Réseau institutionnel', exact: true }).click();
  const network = page.locator('.network-module');
  await expect(network).toContainText('Consultation seule : réparez le registre local avant de préparer ou modifier un échange.');
  await expect(network.getByRole('button', { name: 'Rédiger pour ce partenaire', exact: true })).toBeDisabled();
  await expect(network.getByRole('button', { name: 'Préparer le scénario', exact: true })).toBeDisabled();
  const mutationButtons = network.getByRole('button', { name: /^(Simuler la transmission|Simuler la réception|Confirmer l’accusé fictif|Relancer la simulation)$/ });
  expect(await mutationButtons.count()).toBeGreaterThan(0);
  for (const mutation of await mutationButtons.all()) await expect(mutation).toBeDisabled();
  await network.getByRole('button', { name: 'Historique', exact: true }).first().click();
  const history = page.getByRole('dialog', { name: /^Échange fictif ·/ });
  await expect(history).toBeVisible();
  for (const mutation of await history.locator('button.primary').all()) await expect(mutation).toBeDisabled();
  await history.getByRole('button', { name: 'Fermer la fenêtre', exact: true }).click();
  expect(await page.evaluate(() => localStorage.getItem('imperium-exchanges-v2'))).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem('imperium-demo-v2'))).toBe(damagedRegister);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(network).toContainText('Consultation seule');
  expect(await page.evaluate(() => localStorage.getItem('imperium-exchanges-v2'))).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem('imperium-demo-v2'))).toBe(damagedRegister);
});

test('le compte B reste propriétaire et doit choisir un destinataire distinct', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('./#/login');
  await page.getByRole('combobox', {name: 'Administration de démonstration',exact:true}).selectOption('partenaire-b');
  await fillDemoCredentials(page);
  await page.getByRole('button',{name:'Ouvrir la démonstration',exact:true}).click();
  await page.getByRole('link', { name: 'Réseau institutionnel', exact: true }).click();
  const destination = page.getByRole('combobox', { name: 'Institution destinataire', exact: true });
  await destination.selectOption({ value: '' });
  await page.getByRole('button', { name: 'Nouveau courrier', exact: true }).click();
  const form = page.getByRole('dialog', { name: 'Enregistrer un courrier fictif', exact: true });
  await form.getByRole('button', { name: 'Courrier sortant', exact: true }).click();
  const owner = form.getByRole('combobox', { name: /Institution propriétaire du dossier/ });
  await expect(owner).toBeDisabled();
  await expect(owner).toHaveValue('partenaire-b');
  const subject = 'Courrier fictif depuis B pour éprouver le changement de destinataire';
  await form.getByRole('textbox', { name: /Objet du courrier/ }).fill(subject);
  await form.getByRole('textbox', { name: /Destinataire fictif/ }).fill('Institution pilote A');
  await form.getByRole('button', { name: 'Enregistrer le courrier', exact: true }).click();
  const detail = page.getByRole('dialog', { name: 'Fiche de correspondance', exact: true });
  await expect(detail.getByRole('heading', { name: subject, exact: true })).toBeVisible();
  const reference = await detail.locator('.detail-title .reference').innerText();
  for (const name of ['Passer à « Affecté »', 'Passer à « En traitement »', 'Passer à « En validation »', 'Valider le dossier']) {
    await detail.getByRole('button', { name, exact: true }).click();
  }
  await closeDetail(detail);
  await page.getByRole('combobox', { name: 'Courrier sortant validé', exact: true }).selectOption({ label: `${reference} · ${subject}` });
  await expect(destination).toHaveValue('');
  await expect(destination.getByRole('option', { name: /Institution partenaire B/ })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Préparer le scénario', exact: true })).toBeDisabled();
  await destination.selectOption({ value: 'pilote-a' });
  await page.getByRole('button', { name: 'Préparer le scénario', exact: true }).click();
  const exchange = page.getByRole('dialog', { name: `Échange fictif · ${reference}`, exact: true });
  await expect(exchange).toBeVisible();
  await expect(exchange.locator('dl dd').nth(0)).toHaveText('Institution partenaire B');
  await expect(exchange.locator('dl dd').nth(1)).toHaveText('Institution pilote A');
});
