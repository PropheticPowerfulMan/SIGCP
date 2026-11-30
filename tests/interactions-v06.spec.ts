import { test, expect, type Page } from '@playwright/test';

async function enterDemo(page: Page) {
  await page.goto('./#/login', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Ouvrir la démonstration', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Vue d’ensemble');
  await expect(page.locator('[data-action-effect]')).toHaveCount(0);
}

test('le retour tactile ne modifie ni le contenu du bouton ni son action native', async ({ page }) => {
  await enterDemo(page);
  const button = page.getByRole('button', { name: 'Ouvrir les notifications', exact: true });
  const originalMarkup = await button.innerHTML();
  const bounds = (await button.boundingBox())!;
  await page.mouse.move(bounds.x + bounds.width * .3, bounds.y + bounds.height * .6);
  await page.mouse.down();
  const effect = page.locator('body > [data-action-effect]').last();
  await expect(effect).toBeVisible();
  await expect(effect).toHaveAttribute('aria-hidden', 'true');
  expect(await button.innerHTML()).toBe(originalMarkup);
  await expect(button).toHaveAttribute('aria-expanded', 'false');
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
