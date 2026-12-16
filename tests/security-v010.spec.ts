import { expect, test, type Page } from '@playwright/test';
import { fillDemoCredentials } from './demo-login';

const EMAIL_LABEL = 'Adresse e-mail de démonstration';
const PASSWORD_LABEL = 'Mot de passe de démonstration';
const OPEN_DEMO = 'Ouvrir la démonstration';
const SESSION_KEY = 'imperium-demo-session';

async function openLogin(page: Page) {
  await page.goto('./#/login', { waitUntil: 'domcontentloaded' });
  await expect(page.getByLabel(EMAIL_LABEL, { exact: true })).toBeVisible();
}

test('la connexion annonce les champs vides et les mauvais identifiants avec un focus utile', async ({ page }) => {
  await openLogin(page);
  const email = page.getByLabel(EMAIL_LABEL, { exact: true });
  const password = page.getByLabel(PASSWORD_LABEL, { exact: true });
  const submit = page.getByRole('button', { name: OPEN_DEMO, exact: true });
  const alert = page.getByRole('alert');

  await submit.click();
  await expect(alert).toContainText('Vérifiez les champs signalés');
  await expect(email).toBeFocused();
  await expect(email).toHaveAttribute('aria-invalid', 'true');
  await expect(email).toHaveAccessibleDescription(/Saisissez l’adresse e-mail de démonstration/);
  await expect(password).toHaveAccessibleDescription(/Saisissez le mot de passe de démonstration/);

  await email.fill('agent@ipa.sigcp.test');
  await submit.click();
  await expect(password).toBeFocused();
  await expect(password).toHaveAttribute('aria-invalid', 'true');

  await password.fill('FAUX-MOT-DE-PASSE-RECETTE');
  await submit.click();
  await expect(alert).toContainText('La connexion de démonstration n’a pas abouti.');
  await expect(password).toBeFocused();
  await expect(password).toHaveAccessibleDescription(/ne correspondent pas à un compte de démonstration/);
  await expect(page.locator('.app')).toHaveCount(0);
  expect(await page.evaluate(key => sessionStorage.getItem(key), SESSION_KEY)).toBeNull();
});

test('les comptes publics suivent le profil, le mot de passe se masque et la fermeture vide la connexion', async ({ page }) => {
  await openLogin(page);
  const email = page.getByLabel(EMAIL_LABEL, { exact: true });
  const password = page.getByLabel(PASSWORD_LABEL, { exact: true });
  await fillDemoCredentials(page);
  await expect(email).toHaveValue('agent@ipa.sigcp.test');
  await expect(password).toHaveValue('SIGCP-IPA-01');
  await expect(password).toHaveAttribute('type', 'password');
  await expect(email).toBeFocused();

  await page.getByRole('button', { name: 'Afficher le mot de passe de démonstration', exact: true }).click();
  await expect(password).toHaveAttribute('type', 'text');
  const hide = page.getByRole('button', { name: 'Masquer le mot de passe de démonstration', exact: true });
  await expect(hide).toHaveAttribute('aria-pressed', 'true');
  await hide.click();
  await expect(password).toHaveAttribute('type', 'password');

  await page.getByRole('combobox', { name: 'Profil de démonstration', exact: true }).selectOption('Autorité de validation');
  await expect(email).toHaveValue('validation@ipa.sigcp.test');
  await expect(password).toHaveValue('');
  await fillDemoCredentials(page);
  await page.getByRole('button', { name: OPEN_DEMO, exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Centre de validation');

  await page.getByRole('button', { name: /Ouvrir le profil pilote/ }).click();
  const profile = page.getByRole('dialog', { name: 'Profil de démonstration', exact: true });
  await expect(profile).toContainText('Autorité de validation');
  await profile.getByRole('button', { name: 'Fermer la session de démonstration', exact: true }).click();
  await expect(email).toBeVisible();
  await expect(email).toHaveValue('');
  await expect(password).toHaveValue('');
  await expect(password).toHaveAttribute('type', 'password');
  expect(await page.evaluate(key => sessionStorage.getItem(key), SESSION_KEY)).toBeNull();
});

test('les saisies de connexion ne quittent pas l’écran par stockage, URL ou requête', async ({ page, context, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const requests: string[] = [];
  const externalAttempts: string[] = [];
  await context.route('**/*', async route => {
    const request = route.request();
    requests.push(JSON.stringify({ url: request.url(), body: request.postData(), headers: request.headers() }));
    if (new URL(request.url()).origin !== origin) {
      externalAttempts.push(request.url());
      await route.abort();
    } else await route.continue();
  });
  await page.addInitScript(() => {
    const target = window as typeof window & { __sigcpStorageWrites: string[] };
    target.__sigcpStorageWrites = [];
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key: string, value: string) {
      target.__sigcpStorageWrites.push(JSON.stringify([key, value]));
      return setItem.call(this, key, value);
    };
  });
  await openLogin(page);
  const privateEmail = 'saisie-non-envoyee@ipa.sigcp.test';
  const privatePassword = 'FAUX-SECRET-LOCAL-RECETTE-9042';
  await page.getByLabel(EMAIL_LABEL, { exact: true }).fill(privateEmail);
  await page.getByLabel(PASSWORD_LABEL, { exact: true }).fill(privatePassword);
  await page.getByRole('button', { name: OPEN_DEMO, exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('n’a pas abouti');
  await fillDemoCredentials(page);
  await page.getByRole('button', { name: OPEN_DEMO, exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Vue d’ensemble');

  const persisted = await page.evaluate(() => {
    const values = (storage: Storage) => Object.keys(storage).map(key => [key, storage.getItem(key)]);
    return JSON.stringify({
      local: values(localStorage), session: values(sessionStorage),
      writes: (window as typeof window & { __sigcpStorageWrites: string[] }).__sigcpStorageWrites,
    });
  });
  for (const credential of [privateEmail, privatePassword, 'agent@ipa.sigcp.test', 'SIGCP-IPA-01']) {
    expect(persisted).not.toContain(credential);
    expect(JSON.stringify(requests)).not.toContain(credential);
    expect(JSON.stringify(requests)).not.toContain(encodeURIComponent(credential));
    expect(page.url()).not.toContain(encodeURIComponent(credential));
  }
  expect(externalAttempts).toEqual([]);
  expect(new URL(page.url()).search).toBe('');
});

for (const scenario of ['ancienne version', 'session expirée'] as const) {
  test(`une ${scenario} ne rouvre pas le pilote au démarrage`, async ({ page }) => {
    const startedAt = new Date(Date.now() - 9 * 60 * 60 * 1000).toISOString();
    const raw = scenario === 'ancienne version'
      ? { version: 1, role: 'Agent pilote', startedAt: new Date().toISOString() }
      : { version: 3, institutionId: 'pilote-a', role: 'Agent pilote', startedAt, expiresAt: new Date(Date.parse(startedAt) + 8 * 60 * 60 * 1000).toISOString() };
    await page.addInitScript(({ key, value }) => sessionStorage.setItem(key, value), { key: SESSION_KEY, value: JSON.stringify(raw) });
    await page.goto('./#/dashboard', { waitUntil: 'domcontentloaded' });
    await expect(page.getByLabel(EMAIL_LABEL, { exact: true })).toBeVisible();
    await expect(page.locator('.app')).toHaveCount(0);
    expect(await page.evaluate(key => sessionStorage.getItem(key), SESSION_KEY)).toBeNull();
  });
}

type CspProbe = {
  inlineExecuted: boolean;
  attributeExecuted: boolean;
  violations: { directive: string; blockedURI: string; disposition: string }[];
};
type CspProbeWindow = Window & typeof globalThis & { __sigcpCsp: CspProbe };

test('la CSP bloque réellement scripts injectés, base, formulaire et image externe', async ({ page, context, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const externalAttempts: string[] = [];
  // A regressed policy must fail the test without allowing an external request.
  await context.route('**/*', async route => {
    if (new URL(route.request().url()).origin !== origin) {
      externalAttempts.push(route.request().url());
      await route.abort();
    } else await route.continue();
  });
  await page.addInitScript(() => {
    const target = window as CspProbeWindow;
    target.__sigcpCsp = { inlineExecuted: false, attributeExecuted: false, violations: [] };
    document.addEventListener('securitypolicyviolation', event => {
      target.__sigcpCsp.violations.push({ directive: event.effectiveDirective, blockedURI: event.blockedURI, disposition: event.disposition });
    });
  });
  await openLogin(page);
  const initialURL = page.url();
  const bases = await page.evaluate(() => {
    const before = document.baseURI;
    const script = document.createElement('script');
    script.textContent = 'window.__sigcpCsp.inlineExecuted = true';
    document.body.appendChild(script);

    const button = document.createElement('button');
    button.setAttribute('onclick', 'window.__sigcpCsp.attributeExecuted = true');
    document.body.appendChild(button);
    button.click();

    const base = document.createElement('base');
    base.href = 'https://security-probe.invalid/escaped/';
    document.head.appendChild(base);
    const after = document.baseURI;

    const image = document.createElement('img');
    image.src = 'https://security-probe.invalid/blocked-image.png';
    document.body.appendChild(image);

    const form = document.createElement('form');
    form.action = 'https://security-probe.invalid/blocked-submit';
    form.method = 'POST';
    document.body.appendChild(form);
    HTMLFormElement.prototype.submit.call(form);
    return { before, after };
  });
  await expect.poll(() => page.evaluate(() => (window as CspProbeWindow).__sigcpCsp.violations
    .filter(event => event.disposition === 'enforce').map(event => event.directive))).toEqual(expect.arrayContaining([
    'script-src-elem', 'script-src-attr', 'base-uri', 'form-action', 'img-src',
  ]));
  const probe = await page.evaluate(() => (window as CspProbeWindow).__sigcpCsp);
  expect(probe.inlineExecuted).toBe(false);
  expect(probe.attributeExecuted).toBe(false);
  expect(probe.violations.some(event => event.directive === 'script-src-elem' && event.blockedURI === 'inline')).toBe(true);
  expect(bases.after).toBe(bases.before);
  expect(page.url()).toBe(initialURL);
  expect(externalAttempts).toEqual([]);
});

test('les balises d’un courrier conservé sont affichées comme texte après rechargement', async ({ page, context }) => {
  const imageRequests: string[] = [];
  await context.route('**/security-xss-probe', async route => { imageRequests.push(route.request().url()); await route.abort(); });
  const subject = '<img src="/SIGCP/security-xss-probe" onerror="document.body.dataset.xss=1">';
  const notes = '<script>document.body.dataset.xss=2</script> Observations fictives.';
  await openLogin(page);
  await fillDemoCredentials(page);
  await page.getByRole('button', { name: OPEN_DEMO, exact: true }).click();
  await page.getByRole('button', { name: 'Nouveau courrier', exact: true }).click();
  const form = page.getByRole('dialog', { name: 'Enregistrer un courrier fictif', exact: true });
  await form.getByLabel('Objet du courrier', { exact: false }).fill(subject);
  await form.getByLabel('Expéditeur fictif', { exact: false }).fill('Expéditeur de recette fictif');
  await form.getByLabel('Observations', { exact: true }).fill(notes);
  await form.getByRole('button', { name: 'Enregistrer le courrier', exact: true }).click();
  const detail = page.getByRole('dialog', { name: 'Fiche de correspondance', exact: true });
  await expect(detail.locator('.detail-title h2')).toHaveText(subject);
  await detail.getByRole('button', { name: 'Fermer la fenêtre', exact: true }).click();

  await page.goto('./#/entrant', { waitUntil: 'domcontentloaded' });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('textbox', { name: 'Rechercher dans le registre', exact: true }).fill('security-xss-probe');
  await expect(page.locator('tbody tr')).toHaveCount(1);
  await expect(page.locator('tbody .mail-title strong')).toHaveText(subject);
  await page.locator('tbody .mail-title').click();
  await expect(detail.locator('.observations p')).toHaveText(notes);
  await expect(detail.locator('.detail-title h2 img, .observations script')).toHaveCount(0);
  expect(await page.evaluate(() => document.body.dataset.xss)).toBeUndefined();
  expect(imageRequests).toEqual([]);
});
