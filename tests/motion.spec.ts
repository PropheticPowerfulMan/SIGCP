import { test, expect, type Page } from '@playwright/test';

async function enterDemo(page: Page) {
  await page.goto('./#/login', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Ouvrir la démonstration', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Vue d’ensemble');
  await expect(page.locator('[data-action-effect]')).toHaveCount(0);
}

async function routeIs(page: Page, route: string, title: string) {
  await expect.poll(() => new URL(page.url()).hash).toBe(`#/${route}`);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(title);
}

async function ownedAnimations(page: Page) {
  return page.evaluate(() => document.getAnimations().filter(animation =>
    animation.id.startsWith('imperium-motion'),
  ).length);
}

test('une rubrique active recliquée ne désynchronise pas les liens profonds et Retour/Suivant', async ({ page }) => {
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await enterDemo(page);
  const incoming = page.getByRole('link', { name: /Courriers entrants/ });
  await incoming.click();
  await routeIs(page, 'entrant', 'Courriers entrants');
  await incoming.click();
  await routeIs(page, 'entrant', 'Courriers entrants');

  // Native deep-link changes must not inherit a pending internal navigation.
  await page.evaluate(() => { location.hash = '/sortant'; });
  await routeIs(page, 'sortant', 'Courriers sortants');
  await page.evaluate(() => { location.hash = '/workflow'; });
  await routeIs(page, 'workflow', 'Circuits de traitement');
  await page.goBack();
  await routeIs(page, 'sortant', 'Courriers sortants');
  await page.goBack();
  await routeIs(page, 'entrant', 'Courriers entrants');
  await page.goForward();
  await routeIs(page, 'sortant', 'Courriers sortants');
  await page.goForward();
  await routeIs(page, 'workflow', 'Circuits de traitement');
  await page.getByRole('link', { name: 'Vue d’ensemble', exact: true }).click();
  await routeIs(page, 'dashboard', 'Vue d’ensemble');
  await page.locator('.metric-action').first().focus();
  await page.keyboard.press('Enter');
  await routeIs(page, 'workflow', 'Circuits de traitement');
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
});

test('la préférence d’animation persiste et la réduction du système reste prioritaire', async ({ page }) => {
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await enterDemo(page);
  await page.evaluate(() => { location.hash = '/settings'; });
  await routeIs(page, 'settings', 'Paramètres du pilote');
  const preference = page.getByRole('combobox', { name: 'Animations de l’interface', exact: true });
  expect(await preference.locator('option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value))).toEqual(['system', 'full', 'reduced']);
  await preference.selectOption('reduced');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
  expect(await page.evaluate(() => localStorage.getItem('imperium-motion'))).toBe('reduced');

  await page.getByRole('button', { name: 'Nouveau courrier', exact: true }).click();
  const form = page.getByRole('dialog', { name: 'Enregistrer un courrier fictif', exact: true });
  await expect(form).toBeVisible();
  await expect(page.locator('[data-action-effect]')).toHaveCount(0);
  await form.getByRole('button', { name: 'Fermer la fenêtre', exact: true }).click();
  await expect(page.locator('[data-action-effect]')).toHaveCount(0);

  await page.reload({ waitUntil: 'domcontentloaded' });
  await routeIs(page, 'settings', 'Paramètres du pilote');
  await expect(preference).toHaveValue('reduced');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
  await preference.selectOption('full');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'full');
  expect(await page.evaluate(() => localStorage.getItem('imperium-motion'))).toBe('full');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
  await expect.poll(() => ownedAnimations(page)).toBe(0);
  expect(await page.evaluate(() => localStorage.getItem('imperium-motion'))).toBe('full');
});

test('les transitions préservent le focus et les ondes restent alignées dans le dialogue natif', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await enterDemo(page);
  // Navigate and focus/open search in one task, before the delayed heading focus.
  await page.evaluate(() => {
    const link = document.querySelector<HTMLAnchorElement>('a[href="#/entrant"]');
    const search = document.querySelector<HTMLButtonElement>('.global-search-trigger');
    if (!link || !search) throw new Error('Navigation ou recherche indisponible');
    link.click();
    search.focus({ preventScroll: true });
    search.click();
  });
  const search = page.getByRole('dialog', { name: 'Recherche globale', exact: true });
  await expect(search).toBeVisible();
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  await expect(search.getByRole('searchbox')).toBeFocused();
  await expect(search).toHaveCSS('transform', 'none');
  await expect(search).toHaveCSS('filter', 'none');
  await search.getByRole('searchbox').fill('pilote');
  const results = search.locator('.global-search-results');
  await expect(results).toBeVisible();
  await expect.poll(() => results.evaluate(element => element.scrollHeight > element.clientHeight)).toBe(true);
  const close = search.getByRole('button', { name: 'Fermer la fenêtre', exact: true });
  type FeedbackSnapshot = {
    dx: number; dy: number; dw: number; dh: number; hidden: string | null;
    display: string; visibility: string; width: number; height: number; directChild: boolean;
  };
  type FeedbackProbe = { snapshot: FeedbackSnapshot | null; scrollSeen: boolean; scrollOffset: number; removedAfterScroll: boolean };
  await search.evaluate(dialog => {
    const list = dialog.querySelector<HTMLElement>('.global-search-results')!;
    const state: FeedbackProbe = { snapshot: null, scrollSeen: false, scrollOffset: 0, removedAfterScroll: false };
    (window as Window & { __sigcpDialogWaveProbe?: FeedbackProbe }).__sigcpDialogWaveProbe = state;
    let tracked: HTMLElement | null = null;
    const scrolled = (event: Event) => {
      if (event.target !== list) return;
      state.scrollOffset = list.scrollTop;
      state.scrollSeen = state.scrollOffset > 0;
    };
    window.addEventListener('scroll', scrolled, { capture: true, passive: true });
    const observer = new MutationObserver(() => {
      const effect = dialog.querySelector<HTMLElement>(':scope > [data-action-effect]');
      if (!state.snapshot && effect) {
        const button = dialog.querySelector<HTMLButtonElement>('button[aria-label="Fermer la fenêtre"]')!;
        const expected = button.getBoundingClientRect(), actual = effect.getBoundingClientRect();
        const style = getComputedStyle(effect);
        state.snapshot = {
          dx: Math.abs(expected.x - actual.x), dy: Math.abs(expected.y - actual.y),
          dw: Math.abs(expected.width - actual.width), dh: Math.abs(expected.height - actual.height),
          hidden: effect.getAttribute('aria-hidden'), display: style.display, visibility: style.visibility,
          width: actual.width, height: actual.height, directChild: effect.parentElement === dialog,
        };
        tracked = effect;
        // Capture and real scrolling stay in the browser, before the short wave expires.
        requestAnimationFrame(() => { list.scrollTop = 120; });
      }
      if (tracked && !tracked.isConnected) {
        state.removedAfterScroll = state.scrollSeen;
        observer.disconnect();
        window.removeEventListener('scroll', scrolled, true);
      }
    });
    observer.observe(dialog, { childList: true, subtree: true });
  });
  const bounds = (await close.boundingBox())!;
  await close.dispatchEvent('pointerdown', {
    bubbles: true, button: 0, isPrimary: true, pointerId: 71, pointerType: 'mouse',
    clientX: bounds.x + bounds.width / 2, clientY: bounds.y + bounds.height / 2,
  });
  await expect.poll(() => page.evaluate(() => Boolean((window as Window & { __sigcpDialogWaveProbe?: FeedbackProbe }).__sigcpDialogWaveProbe?.snapshot))).toBe(true);
  const geometry = await page.evaluate(() => (window as Window & { __sigcpDialogWaveProbe?: FeedbackProbe }).__sigcpDialogWaveProbe?.snapshot);
  if (!geometry) throw new Error('Aucune onde observée dans le dialogue');
  for (const distance of [geometry.dx, geometry.dy, geometry.dw, geometry.dh]) expect(distance).toBeLessThanOrEqual(2);
  expect(geometry.hidden).toBe('true');
  expect(geometry.display).not.toBe('none');
  expect(geometry.visibility).toBe('visible');
  expect(geometry.width).toBeGreaterThan(0);
  expect(geometry.height).toBeGreaterThan(0);
  expect(geometry.directChild).toBe(true);
  await expect.poll(() => page.evaluate(() => Boolean((window as Window & { __sigcpDialogWaveProbe?: FeedbackProbe }).__sigcpDialogWaveProbe?.removedAfterScroll))).toBe(true);
  expect(await page.evaluate(() => (window as Window & { __sigcpDialogWaveProbe?: FeedbackProbe }).__sigcpDialogWaveProbe?.scrollOffset ?? 0)).toBeGreaterThan(0);
  await expect(page.locator('[data-action-effect]')).toHaveCount(0);
  await close.click();
  await expect(search).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Ouvrir la recherche globale', exact: true })).toBeFocused();
});

test('la réduction en direct arrête les animations, les couleurs forcées restent lisibles à 320 pixels', async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'none' });
  // Slow only real application animations so cancellation can be observed reliably.
  await page.addInitScript(() => {
    const original = Element.prototype.animate;
    Element.prototype.animate = function (this: Element, frames: Keyframe[] | PropertyIndexedKeyframes | null, options?: number | KeyframeAnimationOptions): Animation {
      const animation = original.call(this, frames, options);
      queueMicrotask(() => {
        if (animation.id.startsWith('imperium-motion') && animation.playState !== 'idle') animation.effect?.updateTiming({ duration: 10_000 });
      });
      return animation;
    };
  });
  await enterDemo(page);
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'full');
  await expect.poll(() => ownedAnimations(page)).toBeGreaterThan(0);
  expect(await page.locator('.stats-grid .metric').first().locator('strong').innerText()).toBe('42');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
  await expect.poll(() => ownedAnimations(page)).toBe(0);

  // Analytics contains both graph types; printing must retain their final geometry.
  await page.evaluate(() => { location.hash = '/analytics'; });
  await routeIs(page, 'analytics', 'Synthèses & statistiques');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'full');
  await expect.poll(() => ownedAnimations(page)).toBeGreaterThan(0);
  await expect(page.locator('.trend-bar')).not.toHaveCount(0);
  await expect(page.locator('.service-fill')).not.toHaveCount(0);
  await page.emulateMedia({ media: 'print', reducedMotion: 'no-preference', forcedColors: 'none' });
  await expect.poll(() => ownedAnimations(page)).toBe(0);
  expect(await page.locator('.trend-bar,.service-fill').evaluateAll(elements =>
    elements.every(element => getComputedStyle(element).transform === 'none'),
  )).toBe(true);

  // Forced colours alone also keep the interface in its quiet, complete state.
  await page.emulateMedia({ media: 'screen', reducedMotion: 'no-preference', forcedColors: 'active' });
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
  await page.evaluate(() => { location.hash = '/dashboard'; });
  await routeIs(page, 'dashboard', 'Vue d’ensemble');
  await page.setViewportSize({ width: 320, height: 760 });
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('.stats-grid .metric').first().locator('strong')).toHaveText('42');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await expect.poll(() => ownedAnimations(page)).toBe(0);
  await expect(page.locator('[data-action-effect]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
