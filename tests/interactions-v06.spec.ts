import { fillDemoCredentials } from './demo-login';
import { test, expect, type Page } from '@playwright/test';

test.use({ reducedMotion: 'no-preference', forcedColors: 'none' });

async function enterDemo(page: Page) {
  await page.goto('./#/login', { waitUntil: 'domcontentloaded' });
  await fillDemoCredentials(page);
  await page.getByRole('button', { name: 'Ouvrir la démonstration', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Vue d’ensemble');
  await expect(page.locator('[data-action-effect]')).toHaveCount(0);
}

test('le retour tactile ne modifie ni le contenu du bouton ni son action native', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await enterDemo(page);
  const button = page.getByRole('button', { name: 'Ouvrir les notifications', exact: true });
  const originalMarkup = await button.innerHTML();
  type FeedbackSnapshot = {
    hidden: string | null; display: string; visibility: string; width: number; height: number;
    dx: number; dy: number; dw: number; dh: number; buttonMarkup: string; expanded: string | null;
  };
  await button.evaluate(control => {
    const probe = window as Window & { __sigcpLegacyWaveSnapshot?: FeedbackSnapshot | null };
    probe.__sigcpLegacyWaveSnapshot = null;
    const observer = new MutationObserver(() => {
      const effect = document.querySelector<HTMLElement>('body > [data-action-effect]');
      if (!effect) return;
      const expected = control.getBoundingClientRect(), actual = effect.getBoundingClientRect();
      const style = getComputedStyle(effect);
      probe.__sigcpLegacyWaveSnapshot = {
        hidden: effect.getAttribute('aria-hidden'), display: style.display, visibility: style.visibility,
        width: actual.width, height: actual.height,
        dx: Math.abs(expected.x - actual.x), dy: Math.abs(expected.y - actual.y),
        dw: Math.abs(expected.width - actual.width), dh: Math.abs(expected.height - actual.height),
        buttonMarkup: control.innerHTML, expanded: control.getAttribute('aria-expanded'),
      };
      observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  });
  const bounds = (await button.boundingBox())!;
  await page.mouse.move(bounds.x + bounds.width * .3, bounds.y + bounds.height * .6);
  await page.mouse.down();
  await expect.poll(() => page.evaluate(() => Boolean((window as Window & { __sigcpLegacyWaveSnapshot?: FeedbackSnapshot | null }).__sigcpLegacyWaveSnapshot))).toBe(true);
  const snapshot = await page.evaluate(() => (window as Window & { __sigcpLegacyWaveSnapshot?: FeedbackSnapshot | null }).__sigcpLegacyWaveSnapshot);
  if (!snapshot) throw new Error('Aucune onde observée pendant l’appui');
  expect(snapshot.hidden).toBe('true');
  expect(snapshot.display).not.toBe('none');
  expect(snapshot.visibility).toBe('visible');
  expect(snapshot.width).toBeGreaterThan(0);
  expect(snapshot.height).toBeGreaterThan(0);
  for (const distance of [snapshot.dx, snapshot.dy, snapshot.dw, snapshot.dh]) expect(distance).toBeLessThanOrEqual(2);
  expect(snapshot.buttonMarkup).toBe(originalMarkup);
  expect(snapshot.expanded).toBe('false');
  await page.mouse.up();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.notification-panel')).toBeVisible();
  await expect(page.locator('[data-action-effect]')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('les touches Espace et Entrée conservent le focus et le dialogue reçoit son propre effet', async ({ page }) => {
  await enterDemo(page);
  const notifications = page.getByRole('button', { name: 'Ouvrir les notifications', exact: true });
  await notifications.focus();
  await page.keyboard.down('Space');
  await expect(page.locator('[data-action-effect]')).toBeVisible();
  await expect(notifications).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.up('Space');
  await expect(notifications).toHaveAttribute('aria-expanded', 'true');
  await expect(notifications).toBeFocused();
  await page.getByRole('button', { name: 'Fermer les notifications', exact: true }).click();

  const search = page.getByRole('button', { name: 'Ouvrir la recherche globale', exact: true });
  await search.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Recherche globale', exact: true });
  await expect(dialog).toHaveCount(1);
  const close = dialog.getByRole('button', { name: 'Fermer la fenêtre', exact: true });
  const bounds = (await close.boundingBox())!;
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.mouse.down();
  await expect(dialog.locator(':scope > [data-action-effect]')).toBeVisible();
  await page.mouse.up();
  await expect(dialog).toHaveCount(0);
  await expect(search).toBeFocused();
  await expect(page.locator('[data-action-effect]')).toHaveCount(0);
});

test('un contrôle explicitement occupé ne rejoue pas son action et retrouve son fonctionnement ensuite', async ({ page }) => {
  await enterDemo(page);
  const button = page.getByRole('button', { name: 'Ouvrir les notifications', exact: true });
  await button.evaluate(element => element.setAttribute('aria-busy', 'true'));
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('.notification-panel')).toHaveCount(0);
  await expect(page.locator('[data-action-effect]')).toHaveCount(0);
  await button.evaluate(element => { element.removeAttribute('aria-busy'); element.setAttribute('aria-disabled', 'true'); });
  await page.keyboard.press('Enter');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await button.evaluate(element => element.removeAttribute('aria-disabled'));
  await page.keyboard.press('Enter');
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.notification-panel')).toBeVisible();
});

test.describe('confort avec mouvements réduits', () => {
  test.use({ reducedMotion: 'reduce' });
  test('les effets animés restent absents et le bouton reste utilisable au clavier', async ({ page }) => {
    await enterDemo(page);
    const button = page.getByRole('button', { name: 'Ouvrir les notifications', exact: true });
    await button.focus();
    await page.keyboard.down('Space');
    await expect(page.locator('[data-action-effect]')).toHaveCount(0);
    expect(await button.evaluate(element => getComputedStyle(element).transform)).toBe('none');
    expect(await button.evaluate(element => getComputedStyle(element).transitionDuration.split(',').every(value => parseFloat(value) === 0))).toBe(true);
    await page.keyboard.up('Space');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(button).toBeFocused();
  });
});
