import { fillDemoCredentials } from './demo-login';
import { test, expect, type Page } from '@playwright/test';

async function enterDemo(page: Page) {
  await page.goto('./#/login', { waitUntil: 'domcontentloaded' });
  await fillDemoCredentials(page);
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

test('les effets visibles se rejouent depuis les paramètres et expliquent les réductions actives', async ({ page }) => {
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'none' });
  type MotionProbe = {
    animations: Array<{ classes: string; duration: number; delay: number; transforms: string[] }>;
    waves: Array<{ background: string; display: string; width: number; height: number; alpha: number }>;
  };
  await page.addInitScript(() => {
    const state: MotionProbe = { animations: [], waves: [] };
    (window as Window & { __sigcpVisibleMotion?: MotionProbe }).__sigcpVisibleMotion = state;
    const original = Element.prototype.animate;
    Element.prototype.animate = function (this: Element, frames: Keyframe[] | PropertyIndexedKeyframes | null, options?: number | KeyframeAnimationOptions): Animation {
      // Observe native frames; do not slow, replace or seek the production animation.
      const animation = original.call(this, frames, options);
      queueMicrotask(() => {
        if (animation.id !== 'imperium-motion' || !(animation.effect instanceof KeyframeEffect)) return;
        const timing = animation.effect.getTiming();
        state.animations.push({
          classes: this.className,
          duration: Number(timing.duration), delay: timing.delay,
          transforms: animation.effect.getKeyframes().map(frame => String(frame.transform ?? '')),
        });
      });
      return animation;
    };
    const seen = new WeakSet<Element>();
    const observeWaves = () => {
      new MutationObserver(() => {
        for (const wave of document.querySelectorAll<HTMLElement>('.action-effect-wave')) {
          if (seen.has(wave)) continue;
          seen.add(wave);
          const style = getComputedStyle(wave), bounds = wave.getBoundingClientRect();
          const alpha = Math.max(0, ...Array.from(style.backgroundImage.matchAll(/rgba\([^)]*,\s*([\d.]+)\)/g), match => Number(match[1])));
          state.waves.push({ background: style.backgroundImage, display: style.display, width: bounds.width, height: bounds.height, alpha });
        }
      }).observe(document.documentElement, { childList: true, subtree: true });
    };
    if (document.documentElement) observeWaves();
    else document.addEventListener('DOMContentLoaded', observeWaves, { once: true });
  });
  await enterDemo(page);
  await page.evaluate(() => { location.hash = '/settings'; });
  await routeIs(page, 'settings', 'Paramètres du pilote');
  const preference = page.getByRole('combobox', { name: 'Animations de l’interface', exact: true });
  const status = page.getByTestId('motion-status');
  const preview = page.getByRole('button', { name: 'Prévisualiser les effets', exact: true });
  await preference.selectOption('full');
  await expect(status).toHaveText('Animations actives');
  await expect(preview).toBeEnabled();
  await page.evaluate(() => {
    const state = (window as Window & { __sigcpVisibleMotion?: MotionProbe }).__sigcpVisibleMotion!;
    state.animations = []; state.waves = [];
  });
  await preview.click();
  await expect.poll(() => page.evaluate(() => {
    const state = (window as Window & { __sigcpVisibleMotion?: MotionProbe }).__sigcpVisibleMotion!;
    return state.animations.some(animation => animation.classes.includes('motion-preview-visual'));
  })).toBe(true);
  const first = await page.evaluate(() => (window as Window & { __sigcpVisibleMotion?: MotionProbe }).__sigcpVisibleMotion!);
  const entry = first.animations.find(animation => animation.classes.includes('motion-preview-visual'))!;
  expect(entry.duration).toBe(480);
  expect(entry.transforms[0]).toContain('translateY(18px)');
  expect(first.animations.every(animation => animation.delay <= 200)).toBe(true);
  expect(first.animations.some(animation => animation.classes.includes('motion-preview-bar') && animation.duration === 900)).toBe(true);
  expect(first.waves.some(wave => wave.display !== 'none' && wave.width > 0 && wave.height > 0 && wave.alpha >= .19)).toBe(true);
  const firstCount = first.animations.filter(animation => animation.classes.includes('motion-preview-visual')).length;
  await preview.click();
  await expect.poll(() => page.evaluate(() =>
    (window as Window & { __sigcpVisibleMotion?: MotionProbe }).__sigcpVisibleMotion!.animations.filter(animation => animation.classes.includes('motion-preview-visual')).length,
  )).toBeGreaterThan(firstCount);

  await preference.selectOption('reduced');
  await expect(status).toHaveText('Animations réduites');
  await expect(preview).toBeDisabled();
  await expect(page.locator('[data-action-effect]')).toHaveCount(0);
  await preference.selectOption('full');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(status).toHaveText('Mouvements réduits par votre appareil');
  await expect(preview).toBeDisabled();
  await expect.poll(() => ownedAnimations(page)).toBe(0);
  await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'active' });
  await expect(status).toHaveText('Mouvements réduits en couleurs forcées');
  await expect(preview).toBeDisabled();
  await expect.poll(() => ownedAnimations(page)).toBe(0);
});

test('les boutons montrent un survol net et une vraie pression sur ordinateur et écran tactile', async ({ page, browser }) => {
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'none' });
  await page.goto('./#/login', { waitUntil: 'domcontentloaded' });
  await fillDemoCredentials(page);
  const enter = page.getByRole('button', { name: 'Ouvrir la démonstration', exact: true });
  await enter.hover();
  await expect.poll(() => enter.evaluate(element => new DOMMatrixReadOnly(getComputedStyle(element).transform).m42)).toBeLessThanOrEqual(-1.9);
  await page.mouse.down();
  try {
    await expect.poll(() => enter.evaluate(element => new DOMMatrixReadOnly(getComputedStyle(element).transform).m11)).toBeLessThanOrEqual(.975);
  } finally { await page.mouse.up(); }
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Vue d’ensemble');

  const touchContext = await browser.newContext({
    baseURL: test.info().project.use.baseURL,
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
    reducedMotion: 'no-preference', forcedColors: 'none', locale: 'fr-FR',
  });
  try {
    const touchPage = await touchContext.newPage();
    await touchPage.goto('./#/login', { waitUntil: 'domcontentloaded' });
    await fillDemoCredentials(touchPage);
    const touchEnter = touchPage.getByRole('button', { name: 'Ouvrir la démonstration', exact: true });
    await touchEnter.scrollIntoViewIfNeeded();
    await expect.poll(() => touchPage.evaluate(() => document.getAnimations().filter(animation => animation.id.startsWith('imperium-motion')).length)).toBe(0);
    expect(await touchPage.evaluate(() => matchMedia('(hover: none)').matches)).toBe(true);
    const bounds = (await touchEnter.boundingBox())!;
    const input = await touchContext.newCDPSession(touchPage);
    await input.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 }] });
    try {
      await expect.poll(() => touchEnter.evaluate(element => new DOMMatrixReadOnly(getComputedStyle(element).transform).m11)).toBeLessThanOrEqual(.975);
    } finally { await input.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] }); }
    await expect(touchEnter).not.toHaveAttribute('data-action-pressed');
    await expect.poll(() => touchEnter.evaluate(element => new DOMMatrixReadOnly(getComputedStyle(element).transform).m11)).toBe(1);
    await touchEnter.tap();
    await expect(touchPage.getByRole('heading', { level: 1 })).toContainText('Vue d’ensemble');
    expect(await touchPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await input.detach();
  } finally { await touchContext.close(); }
});
