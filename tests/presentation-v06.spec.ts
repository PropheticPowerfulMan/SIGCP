import { fillDemoCredentials } from './demo-login';
import { test, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const PDF = '/SIGCP/documents/IMPERIUM_RDC_Presentation.pdf';
const filename = 'IMPERIUM_RDC_Presentation.pdf';
const digest = (value: Buffer) => createHash('sha256').update(value).digest('hex');
async function enter(page: Page) {
  await page.goto('./#/login');
  await fillDemoCredentials(page);
  await page.getByRole('button', { name: 'Ouvrir la démonstration', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Vue d’ensemble');
}

test('le dossier illustré se télécharge depuis la connexion et garde les octets du PDF publié', async ({ page, request }) => {
  await page.goto('./#/login');
  const response = await request.get(PDF);
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/pdf');
  const published = await response.body();
  expect(published.subarray(0, 5).toString()).toBe('%PDF-');
  const card = page.locator('.presentation-card');
  await expect(card.getByRole('link', { name: 'Consulter le PDF' })).toHaveAttribute('href', PDF);
  const event = page.waitForEvent('download');
  await card.getByRole('button', { name: /^Télécharger la présentation/ }).click();
  const download = await event;
  expect(download.suggestedFilename()).toBe(filename);
  expect(await download.failure()).toBeNull();
  const saved = await readFile((await download.path())!);
  expect(digest(saved)).toBe(digest(published));
  await expect(card.getByRole('status')).toContainText('PDF prêt');
});

test.describe('réponse réseau invalide', () => {
test.use({ serviceWorkers: 'block' });
test('le téléchargement bloque les doubles actions et refuse une page HTML avant de permettre un nouvel essai', async ({ page }) => {
  await page.goto('./#/login');
  let calls = 0;
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/documents/IMPERIUM_RDC_Presentation.pdf', async route => {
    calls++;
    await gate;
    await route.fulfill({ status: 200, contentType: 'text/html', body: '<html>Not a presentation</html>' });
  });
  const button = page.getByRole('button', { name: /^Télécharger la présentation/ });
  await button.click();
  const loading = page.getByRole('button', { name: /^Préparation du PDF…/ });
  await expect(loading).toBeDisabled();
  await expect(loading).toHaveAttribute('aria-busy', 'true');
  await loading.evaluate(element => { (element as HTMLButtonElement).click(); (element as HTMLButtonElement).click(); });
  release();
  await expect(page.getByRole('alert')).toContainText('Le PDF n’a pas pu être chargé');
  expect(calls).toBe(1);
  await expect(button).toBeEnabled();
  await page.unroute('**/documents/IMPERIUM_RDC_Presentation.pdf');
  const event = page.waitForEvent('download');
  await button.click();
  expect((await event).suggestedFilename()).toBe(filename);
  await expect(page.locator('.presentation-card').getByRole('status')).toContainText('PDF prêt');
});
});

test('le dossier est disponible dans le menu mobile et se télécharge hors connexion via le service worker', async ({ page, context }) => {
  test.setTimeout(150_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await enter(page);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), { timeout: 20_000 }).toBe(true);
  await expect.poll(() => page.evaluate(async path => {
    for (const name of await caches.keys()) if (await (await caches.open(name)).match(path)) return true;
    return false;
  }, PDF)).toBe(true);
  const network = await context.newCDPSession(page);
  await network.send('Network.enable');
  await network.send('Network.setCacheDisabled', { cacheDisabled: true });
  await context.setOffline(true);
  try {
    const range = await page.evaluate(async path => {
      const response = await fetch(path, { headers: { Range: 'bytes=0-4' } });
      return { status: response.status, body: await response.text(), contentRange: response.headers.get('Content-Range') };
    }, PDF);
    expect(range.status).toBe(206);
    expect(range.body).toBe('%PDF-');
    expect(range.contentRange).toMatch(/^bytes 0-4\/\d+$/);
    await page.getByRole('button', { name: 'Menu — afficher toutes les rubriques', exact: true }).click();
    const event = page.waitForEvent('download');
    await page.locator('.presentation-sidebar').getByRole('button', { name: /^Télécharger la présentation/ }).click();
    const download = await event;
    expect(download.suggestedFilename()).toBe(filename);
    expect(await download.failure()).toBeNull();
    expect((await readFile((await download.path())!)).subarray(0, 5).toString()).toBe('%PDF-');
    await expect(page.locator('.presentation-sidebar').getByRole('status')).toContainText('PDF prêt');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  } finally {
    await context.setOffline(false);
    await network.detach();
  }
});
