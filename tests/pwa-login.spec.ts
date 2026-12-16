import { test, expect, type Page } from '@playwright/test';
import { fillDemoCredentials } from './demo-login';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';

const OPEN_DEMO = 'Ouvrir la démonstration';
const LOGIN_ROUTE = /#\/login$/;

/** Real worker installation/activation on an isolated origin, without shipping test hooks. */
async function updateOrigin() {
  const root = path.resolve('dist');
  let revision = 1;
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url || '/', 'http://127.0.0.1');
      if (!url.pathname.startsWith('/SIGCP/')) { response.writeHead(404); response.end(); return; }
      const relative = decodeURIComponent(url.pathname.slice('/SIGCP/'.length)) || 'index.html';
      const file = path.resolve(root, relative);
      if (!file.startsWith(root + path.sep)) { response.writeHead(403); response.end(); return; }
      let body = await readFile(file);
      if (relative === 'sw.js') body = Buffer.from(body.toString().replace(/const CACHE_NAME = CACHE_PREFIX \+ [^;]+;/, `const CACHE_NAME = CACHE_PREFIX + "update-recipe-${revision}";`));
      const mime: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.pdf': 'application/pdf' };
      response.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      response.end(body);
    } catch { response.writeHead(404); response.end(); }
  });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Update test origin did not start');
  return {
    url: `http://127.0.0.1:${address.port}/SIGCP/`,
    publishNext: () => { revision++; },
    close: async () => { server.closeAllConnections(); await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve())); },
  };
}

async function installFirstWorker(page: Page, url: string) {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('button', { name: OPEN_DEMO, exact: true })).toBeVisible();
  await waitForShellWorker(page);
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await expect(page.getByRole('dialog', { name: 'Une nouvelle version est prête', exact: true })).toHaveCount(0);
}

async function discoverUpdate(page: Page) {
  await page.evaluate(async () => { await (await navigator.serviceWorker.getRegistration())?.update(); });
  await expect.poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.waiting?.state), { timeout: 30_000 }).toBe('installed');
}

async function visitLogin(page: Page) {
  await page.goto('./', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('button', { name: OPEN_DEMO, exact: true })).toBeVisible({ timeout: 30_000 });
}
async function enterDemo(page: Page) {
  await visitLogin(page);
  await fillDemoCredentials(page);
  await page.getByRole('button', { name: OPEN_DEMO, exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Vue d’ensemble', { timeout: 30_000 });
}
async function capturePresentation(page: Page, name: string) {
  await mkdir('docs/screenshots', { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `docs/screenshots/${name}.png`, fullPage: true, animations: 'disabled' });
}
async function waitForShellWorker(page: Page) {
  await expect.poll(() => page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return null;
    const registration = await navigator.serviceWorker.getRegistration();
    return registration?.active?.state ?? null;
  }), { message: 'Le service worker de production doit être installé et actif.', timeout: 30_000 }).toBe('activated');
  const registration = await page.evaluate(async () => {
    const active = await navigator.serviceWorker.getRegistration();
    return { scope: active?.scope ?? '', script: active?.active?.scriptURL ?? '' };
  });
  expect(new URL(registration.scope).pathname).toBe('/SIGCP/');
  expect(new URL(registration.script).pathname).toMatch(/^\/SIGCP\/[^/]+\.js$/);
  return registration;
}

test('un nouveau visiteur arrive sur la connexion de démonstration sans mot de passe réel', async ({ page }) => {
  const capture = process.env.SIGCP_CAPTURE_SCREENSHOTS === '1';
  if (capture) test.setTimeout(120_000);
  await visitLogin(page);
  await expect(page).toHaveURL(LOGIN_ROUTE);
  await expect(page.getByRole('main')).toContainText(/démonstration|fictif/i);
  await expect(page.getByRole('combobox', { name: /Profil de démonstration/ })).toHaveValue('Agent pilote');
  await expect(page.locator('input[type="email"]')).toHaveValue('');
  await expect(page.locator('input[type="password"]')).toHaveValue('');
  const emblem = page.getByRole('img', { name: 'Emblème fourni de la Présidence de la République démocratique du Congo', exact: true });
  await expect(emblem).toBeVisible();
  await expect(emblem).toHaveAttribute('src', /\/SIGCP\/brand\/emblem-presidence\.jpg$/);
  await expect.poll(() => emblem.evaluate(element => element instanceof HTMLImageElement && element.complete && element.naturalWidth > 0)).toBe(true);
  if (capture) await capturePresentation(page, 'login');
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
  if (capture) await capturePresentation(page, 'login-mobile');
  await expect(page.getByRole('button', { name: OPEN_DEMO, exact: true })).toBeEnabled();
  await fillDemoCredentials(page);
  await page.getByRole('button', { name: OPEN_DEMO, exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Vue d’ensemble');
  await expect(page.getByRole('button', { name: /Courriers enregistrés/ })).toContainText('42');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
  if (capture) {
    await capturePresentation(page, 'dashboard-mobile');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await capturePresentation(page, 'dashboard');
  }
});

test('la session fictive survit au rechargement et sa fermeture ramène à la connexion', async ({ page }) => {
  await enterDemo(page);
  await page.evaluate(() => localStorage.setItem('imperium-test-unrelated-preference', 'conserver'));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Vue d’ensemble');
  await page.getByRole('button', { name: 'Ouvrir le profil pilote', exact: false }).click();
  const profile = page.getByRole('dialog', { name: 'Profil de démonstration', exact: true });
  await expect(profile).toBeVisible();
  await expect(profile).toContainText(/Agent pilote/);
  await profile.getByRole('button', { name: 'Fermer la session de démonstration', exact: true }).click();
  await expect(page).toHaveURL(LOGIN_ROUTE);
  await expect(page.getByRole('button', { name: OPEN_DEMO, exact: true })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('imperium-test-unrelated-preference'))).toBe('conserver');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page).toHaveURL(LOGIN_ROUTE);
  await page.goto('./#/dashboard', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('button', { name: OPEN_DEMO, exact: true })).toBeVisible();
});

test('le menu réduit conserve ses liens accessibles et sa préférence après rechargement', async ({ page }) => {
  await enterDemo(page);
  const sidebar = page.getByRole('complementary', { name: 'Navigation principale' });
  expect((await sidebar.boundingBox())!.width).toBeGreaterThan(200);
  await page.getByRole('button', { name: 'Réduire le menu', exact: true }).click();
  await expect.poll(() => sidebar.evaluate(element => Math.round(element.getBoundingClientRect().width))).toBeLessThan(120);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('button', { name: 'Développer le menu', exact: true })).toBeVisible();
  expect((await sidebar.boundingBox())!.width).toBeLessThan(120);
  await sidebar.getByRole('link', { name: /Courriers entrants/ }).click();
  await expect(page).toHaveURL(/#\/entrant$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Courriers entrants');
  await page.getByRole('button', { name: 'Développer le menu', exact: true }).click();
  await expect.poll(() => sidebar.evaluate(element => Math.round(element.getBoundingClientRect().width))).toBeGreaterThan(200);
});

test('le manifeste installe le pilote au bon périmètre avec une vraie icône PNG de 512 pixels', async ({ page, request }) => {
  await visitLogin(page);
  const manifestUrl = await page.locator('link[rel="manifest"]').evaluate(element => (element as HTMLLinkElement).href);
  const response = await request.get(manifestUrl);
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toMatch(/json|manifest/i);
  const manifest = await response.json();
  expect(manifest.name).toBe('SIGCP');
  expect(manifest.short_name).toBe('SIGCP');
  await expect(page.locator('meta[name="apple-mobile-web-app-title"]')).toHaveAttribute('content', 'SIGCP');
  await expect(page).toHaveTitle(/\bSIGCP\b/);
  expect(manifest.id).toBe('/SIGCP/');
  expect(manifest.display).toBe('standalone');
  expect(new URL(manifest.scope, manifestUrl).pathname).toBe('/SIGCP/');
  expect(new URL(manifest.start_url, manifestUrl).pathname).toBe('/SIGCP/');
  expect(new URL(manifest.start_url, manifestUrl).origin).toBe(new URL(manifestUrl).origin);
  expect(Array.isArray(manifest.icons)).toBe(true);
  const icons = manifest.icons as Array<{ src: string; sizes: string; type?: string; purpose?: string }>;
  expect(icons).toEqual(expect.arrayContaining([
    expect.objectContaining({ src: '/SIGCP/brand/icon-round-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }),
    expect.objectContaining({ src: '/SIGCP/brand/icon-round-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }),
    expect.objectContaining({ src: '/SIGCP/brand/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }),
  ]));
  const large = icons.find(icon => icon.sizes.split(/\s+/).includes('512x512') && icon.purpose === 'any');
  expect(large, 'Une icône PNG réelle de 512 × 512 pixels est nécessaire.').toBeTruthy();
  expect(large!.type).toBe('image/png');
  const iconUrl = new URL(large!.src, manifestUrl);
  expect(iconUrl.origin).toBe(new URL(manifestUrl).origin);
  expect(iconUrl.pathname).toBe('/SIGCP/brand/icon-round-512.png');
  const iconResponse = await request.get(iconUrl.href);
  expect(iconResponse.status()).toBe(200);
  expect(iconResponse.headers()['content-type']).toContain('image/png');
  const png = await iconResponse.body();
  expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  expect(png.readUInt32BE(16)).toBe(512);
  expect(png.readUInt32BE(20)).toBe(512);
});

test('le shell de production se recharge hors ligne avec le cache HTTP désactivé', async ({ page, context }) => {
  test.setTimeout(120_000);
  await enterDemo(page);
  await waitForShellWorker(page);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), { timeout: 15_000 }).toBe(true);
  await page.evaluate(() => document.fonts.ready);
  const network = await context.newCDPSession(page);
  await network.send('Network.enable');
  await network.send('Network.setCacheDisabled', { cacheDisabled: true });
  await context.setOffline(true);
  try {
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Vue d’ensemble');
    await expect(page.getByRole('button', { name: /Courriers enregistrés/ })).toContainText('42');
    expect(await page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
    expect(await page.evaluate(() => Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')).some(link => Boolean(link.sheet)))).toBe(true);
    await page.evaluate(() => document.fonts.ready);
    const typography = await page.evaluate(async () => {
      await document.fonts.load('400 16px "IBM Plex Sans"', 'République démocratique du Congo — œuvre fictive');
      const family = getComputedStyle(document.body).fontFamily.split(',')[0].replace(/["']/g, '').trim();
      const loaded = Array.from(document.fonts).filter(face => face.family.replace(/["']/g, '').trim() === 'IBM Plex Sans' && face.status === 'loaded');
      return { family, loadedFaces: loaded.length, regular: document.fonts.check('400 16px "IBM Plex Sans"'), heading: document.fonts.check('700 24px "IBM Plex Sans"') };
    });
    expect(typography.family).toBe('IBM Plex Sans');
    expect(typography.loadedFaces).toBeGreaterThan(0);
    expect(typography.regular).toBe(true);
    expect(typography.heading).toBe(true);
    expect(await page.evaluate(() => Array.from(document.images).filter(image => image.getClientRects().length > 0).every(image => image.complete && image.naturalWidth > 0))).toBe(true);
  } finally {
    await context.setOffline(false);
    await network.detach();
  }
});

test('le service worker conserve uniquement des assets statiques et ignore les sondes API et identité', async ({ page }) => {
  test.setTimeout(120_000);
  await enterDemo(page);
  await waitForShellWorker(page);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await page.evaluate(async () => {
    for (const path of ['api/demo-private-cache-probe', 'auth/demo-session-cache-probe', 'documents/demo-private-cache-probe.pdf']) {
      const headers: Record<string, string> = {};
      if (!path.startsWith('documents/')) headers.Authorization = 'Bearer SYNTHETIC_TEST_ONLY_DO_NOT_CACHE';
      await fetch(new URL(path, location.href.split('#')[0]), {
        headers,
        credentials: 'omit', cache: 'no-store',
      }).then(response => response.arrayBuffer()).catch(() => undefined);
    }
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  const cached = await page.evaluate(async () => {
    const names = await caches.keys();
    const requests = [] as Array<{ cache: string; url: string; authorization: string | null }>;
    for (const name of names) for (const request of await (await caches.open(name)).keys()) {
      requests.push({ cache: name, url: request.url, authorization: request.headers.get('authorization') });
    }
    return { names, requests };
  });
  expect(cached.names.length).toBeGreaterThan(0);
  expect(cached.requests.length).toBeGreaterThan(0);
  const origin = new URL(page.url()).origin;
  const publicPresentation = '/SIGCP/documents/IMPERIUM_RDC_Presentation.pdf';
  expect(cached.requests.some(entry => new URL(entry.url).pathname === publicPresentation)).toBe(true);
  const forbidden = /\/(?:api|auth|oauth|session|sessions|token|tokens|courriers|users|documents|files|uploads|exports)(?:\/|$)/i;
  for (const entry of cached.requests) {
    const url = new URL(entry.url);
    expect(url.origin).toBe(origin);
    expect(url.pathname).toMatch(/^\/SIGCP\//);
    if (url.pathname !== publicPresentation) expect(url.pathname).not.toMatch(forbidden);
    expect(url.search).toBe('');
    expect(entry.authorization).toBeNull();
    const staticAsset = url.pathname === '/SIGCP/' || url.pathname === publicPresentation || /\.(?:html|js|css|woff2?|png|jpe?g|webp|avif|gif|svg|ico|webmanifest)$/i.test(url.pathname) || /\/manifest\.json$/i.test(url.pathname);
    expect(staticAsset, `Le cache ne doit pas contenir de données applicatives : ${url.pathname}`).toBe(true);
  }
});

test('le bouton Installer ouvre une aide accessible lorsque le navigateur ne propose pas de dialogue natif', async ({ page }) => {
  await page.addInitScript(() => {
    window.addEventListener('beforeinstallprompt', event => {
      event.preventDefault(); event.stopImmediatePropagation();
    }, { capture: true });
  });
  await visitLogin(page);
  const loginInstall = page.getByRole('button', { name: /^Installer l’application/ });
  await loginInstall.click();
  const dialog = page.getByRole('dialog', { name: 'Installer SIGCP', exact: true });
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(loginInstall).toBeFocused();
  await fillDemoCredentials(page);
  await page.getByRole('button', { name: OPEN_DEMO, exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Vue d’ensemble');
  const install = page.getByRole('button', { name: 'Installer SIGCP sur cet appareil', exact: true });
  await install.click();
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText(/navigateur|Chrome|Edge|Safari/i);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(install).toBeFocused();
});

test('une vraie mise à jour impose une fenêtre centrale, résiste à Escape et se relance hors connexion sans perdre les données', async ({ page, context }, testInfo) => {
  test.setTimeout(120_000);
  const origin = await updateOrigin();
  try {
    await page.setViewportSize({ width: 390, height: 844 });
    await installFirstWorker(page, origin.url);
    await fillDemoCredentials(page);
    await page.getByRole('button', { name: OPEN_DEMO, exact: true }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Vue d’ensemble');
    const stored = await page.evaluate(() => {
      localStorage.setItem('imperium-update-preservation', 'conserver');
      return localStorage.getItem('imperium-demo-v2');
    });
    origin.publishNext();
    await discoverUpdate(page);
    const dialog = page.getByRole('dialog', { name: 'Une nouvelle version est prête', exact: true });
    await expect(dialog).toBeVisible();
    await expect(page.locator('.pwa-update-dialog')).toHaveCount(1);
    await expect(dialog).toContainText('Mise à jour requise');
    await expect(dialog.getByRole('button', { name: /Plus tard|Fermer|Annuler/ })).toHaveCount(0);
    const accessibility = await new AxeBuilder({ page }).include('.pwa-update-dialog').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(accessibility.violations).toEqual([]);
    expect(accessibility.incomplete.filter(rule => rule.id !== 'color-contrast')).toEqual([]);
    const axeProof = { scope: '.pwa-update-dialog', viewport: page.viewportSize(), violations: accessibility.violations, incomplete: accessibility.incomplete.map(rule => ({ id: rule.id, nodes: rule.nodes.length })), passedRules: accessibility.passes.length, inapplicableRules: accessibility.inapplicable.length };
    await testInfo.attach('mandatory-update-axe.json', { body: JSON.stringify(axeProof, null, 2), contentType: 'application/json' });
    if (process.env.SIGCP_CAPTURE_UPDATE === '1') {
      const capturePath = '.local/v09-update-review';
      await mkdir(capturePath, { recursive: true });
      await writeFile(`${capturePath}/axe.json`, JSON.stringify(axeProof, null, 2));
      for (const size of [{ width: 390, height: 844 }, { width: 1440, height: 1000 }]) {
        await page.setViewportSize(size);
        for (const theme of ['light', 'dark']) {
          await page.evaluate(value => { document.documentElement.dataset.theme = value; }, theme);
          await page.screenshot({ path: `${capturePath}/modal-${size.width}-${theme}.png`, animations: 'disabled' });
        }
      }
      await page.setViewportSize({ width: 390, height: 844 });
      await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
    }
    const position = await dialog.evaluate(element => {
      const bounds = element.getBoundingClientRect(), style = getComputedStyle(element);
      return { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2, width: innerWidth, height: innerHeight, transform: style.transform, filter: style.filter };
    });
    expect(Math.abs(position.x - position.width / 2)).toBeLessThanOrEqual(2);
    expect(Math.abs(position.y - position.height / 2)).toBeLessThanOrEqual(2);
    expect(position.transform).toBe('none'); expect(position.filter).toBe('none');
    await page.keyboard.press('Escape');
    await page.mouse.click(2, 2);
    await expect(dialog).toBeVisible();
    await expect.poll(() => dialog.evaluate(element => element.contains(document.activeElement))).toBe(true);
    // A waiting worker must also be noticed on a fresh page load.
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(dialog).toBeVisible();
    await page.evaluate(() => {
      const send = ServiceWorker.prototype.postMessage;
      ServiceWorker.prototype.postMessage = function(message, transferOrOptions?: Transferable[] | StructuredSerializeOptions) {
        if (message?.type === 'SKIP_WAITING') {
          ServiceWorker.prototype.postMessage = send;
          throw new Error('Synthetic one-time activation failure');
        }
        return send.call(this, message, transferOrOptions as Transferable[]);
      };
    });
    await context.setOffline(true);
    await expect(dialog).toContainText('hors connexion');
    await dialog.getByRole('button', { name: 'Mettre à jour maintenant', exact: true }).click();
    await expect(dialog.getByRole('alert')).toContainText('L’activation n’a pas abouti');
    await expect(dialog.getByRole('button', { name: 'Mettre à jour maintenant', exact: true })).toBeEnabled();
    await Promise.all([
      page.waitForEvent('load'),
      dialog.getByRole('button', { name: 'Mettre à jour maintenant', exact: true }).click(),
    ]);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Vue d’ensemble');
    await expect(dialog).toHaveCount(0);
    const preserved = await page.evaluate(async () => ({ marker: localStorage.getItem('imperium-update-preservation'), records: localStorage.getItem('imperium-demo-v2'), caches: await caches.keys() }));
    expect(preserved.marker).toBe('conserver');
    expect(preserved.records).toBe(stored);
    expect(preserved.caches).toEqual(['imperium-sigcp-shell-update-recipe-2']);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  } finally { await context.setOffline(false); await origin.close(); }
});

test('une activation dans un autre onglet attend la fin de la saisie et retrouve le courrier enregistré après actualisation', async ({ page, context }) => {
  test.setTimeout(120_000);
  const origin = await updateOrigin();
  let other: Page | undefined;
  try {
    await installFirstWorker(page, origin.url);
    await fillDemoCredentials(page);
    await page.getByRole('button', { name: OPEN_DEMO, exact: true }).click();
    await page.getByRole('button', { name: 'Nouveau courrier', exact: true }).click();
    const form = page.getByRole('dialog', { name: 'Enregistrer un courrier fictif', exact: true });
    const subject = 'Saisie fictive conservée pendant la mise à jour';
    await form.getByLabel('Objet du courrier', { exact: false }).fill(subject);
    await form.getByLabel('Expéditeur fictif', { exact: false }).fill('Institution de recette mise à jour');
    other = await context.newPage();
    await other.goto(origin.url, { waitUntil: 'domcontentloaded' });
    await fillDemoCredentials(other);
    await other.getByRole('button', { name: OPEN_DEMO, exact: true }).click();
    await expect(other.getByRole('heading', { level: 1 })).toContainText('Vue d’ensemble');
    origin.publishNext();
    await discoverUpdate(other);
    const dialog = page.getByRole('dialog', { name: 'Une nouvelle version est prête', exact: true });
    const otherDialog = other.getByRole('dialog', { name: 'Une nouvelle version est prête', exact: true });
    await expect(dialog).toBeVisible();
    await expect(otherDialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Mettre à jour maintenant', exact: true })).toHaveCount(0);
    await dialog.getByRole('button', { name: 'Terminer ma saisie', exact: true }).click();
    await expect(dialog).toHaveCount(0);
    await expect(form.getByLabel('Objet du courrier', { exact: false })).toHaveValue(subject);
    await Promise.all([other.waitForEvent('load'), otherDialog.getByRole('button', { name: 'Mettre à jour maintenant', exact: true }).click()]);
    await expect(other.getByRole('heading', { level: 1 })).toContainText('Vue d’ensemble');
    await expect(dialog).toHaveCount(0);
    await expect(form.getByLabel('Objet du courrier', { exact: false })).toHaveValue(subject);
    await form.getByRole('button', { name: 'Enregistrer le courrier', exact: true }).click();
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('activée dans un autre onglet');
    await Promise.all([page.waitForEvent('load'), dialog.getByRole('button', { name: 'Mettre à jour maintenant', exact: true }).click()]);
    await expect(dialog).toHaveCount(0);
    await expect.poll(() => page.evaluate(value => {
      const stored = JSON.parse(localStorage.getItem('imperium-demo-v2') || '[]');
      return Array.isArray(stored) && stored.some(item => item.subject === value);
    }, subject)).toBe(true);
  } finally { await other?.close(); await origin.close(); }
});


test('les paramètres vérifient la version et la veille détecte une publication sans rechargement manuel', async ({ page }) => {
  test.setTimeout(120_000);
  const origin = await updateOrigin();
  try {
    await page.clock.install();
    await installFirstWorker(page, origin.url);
    await fillDemoCredentials(page);
    await page.getByRole('button', { name: OPEN_DEMO, exact: true }).click();
    await page.getByRole('link', { name: 'Paramètres du pilote' }).click();
    const check = page.getByRole('button', { name: 'Vérifier les mises à jour', exact: true });
    await check.click();
    await expect(page.getByText('Aucune nouvelle version n’est disponible.', { exact: true })).toBeVisible();
    const dialog = page.getByRole('dialog', { name: 'Une nouvelle version est prête' });
    await expect(dialog).toHaveCount(0);
    origin.publishNext();
    await page.clock.fastForward(61_000);
    await expect(dialog).toBeVisible({ timeout: 30_000 });
    await expect(dialog.getByRole('button', { name: 'Mettre à jour maintenant' })).toBeEnabled();
    await expect.poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.waiting?.state)).toBe('installed');
  } finally { await origin.close(); }
});

test('la mise à jour laisse terminer un motif de correction puis revient dès son enregistrement', async ({ page }) => {
  test.setTimeout(120_000);
  const origin = await updateOrigin();
  try {
    await installFirstWorker(page, origin.url);
    await page.getByRole('combobox', { name: 'Profil de démonstration' }).selectOption('Autorité de validation');
    await fillDemoCredentials(page);
    await page.getByRole('button', { name: OPEN_DEMO, exact: true }).click();
    await page.getByRole('button', { name: 'Examiner le dossier' }).first().click();
    const reason = page.getByLabel('Demander une correction', { exact: true });
    await reason.fill('À compléter avant validation');
    origin.publishNext();
    await discoverUpdate(page);
    const dialog = page.getByRole('dialog', { name: 'Une nouvelle version est prête' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Mettre à jour maintenant' })).toHaveCount(0);
    await dialog.getByRole('button', { name: 'Terminer ma saisie' }).click();
    await expect(reason).toHaveValue('À compléter avant validation');
    await page.getByRole('button', { name: 'Retourner pour correction' }).click();
    await expect(dialog.getByRole('button', { name: 'Mettre à jour maintenant' })).toBeEnabled();
    await Promise.all([page.waitForEvent('load'), dialog.getByRole('button', { name: 'Mettre à jour maintenant' }).click()]);
    await expect(dialog).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => localStorage.getItem('imperium-demo-v2'))).toContain('À compléter avant validation');
  } finally { await origin.close(); }
});

