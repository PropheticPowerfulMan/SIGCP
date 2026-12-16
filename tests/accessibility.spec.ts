import { fillDemoCredentials } from './demo-login';
import { test, expect, type Page, type TestInfo } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { writeFile } from 'node:fs/promises';

test.use({ reducedMotion: 'no-preference', forcedColors: 'none' });

const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
for (const theme of ['light', 'dark'] as const) {
  for (const width of [1440, 390]) {
    test(`accessibilité AA des parcours de travail · ${theme} · ${width}`, async ({ page }, info: TestInfo) => {
      test.setTimeout(180_000);
      await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
      await page.addInitScript(value => localStorage.setItem('imperium-theme', value), theme);
      const summaries: unknown[] = [];
      async function audit(name: string) {
        await page.evaluate(() => document.fonts.ready);
        // Audit settled surfaces; dedicated motion tests exercise the transitions themselves.
        await page.evaluate(async () => {
          await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
          await Promise.all(document.getAnimations().filter(animation =>
            Number.isFinite(animation.effect?.getComputedTiming().endTime ?? Infinity),
          ).map(animation => animation.finished.catch(() => undefined)));
        });
        const result = await new AxeBuilder({ page }).withTags(tags).analyze();
        const summary = { name, theme, width, viewport: page.viewportSize(), axeVersion: result.testEngine.version,
          violations: result.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, url: v.helpUrl, nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary })) })),
          manualReview: result.incomplete.map(v => ({ id: v.id, nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary })) })),
          passedRules: result.passes.length };
        summaries.push(summary);
        await writeFile(info.outputPath('accessibility.json'), JSON.stringify(summaries, null, 2));
        await info.attach('accessibilité — ' + name, { body: JSON.stringify(summary, null, 2), contentType: 'application/json' });
        expect.soft(summary.violations, JSON.stringify(summary.violations, null, 2)).toEqual([]);
        expect.soft(summary.manualReview.filter(rule => rule.id !== 'color-contrast'), 'Les incertitudes structurelles doivent être résolues.').toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      }
      await page.goto('./#/login', { waitUntil: 'domcontentloaded' });
      const enter = page.getByRole('button', { name: 'Ouvrir la démonstration', exact: true });
      await enter.hover();
      await audit('connexion et action survolée');
      await fillDemoCredentials(page);
      await enter.click();
      await expect(page.getByRole('heading', { level: 1 })).toContainText('Vue d’ensemble');
      await page.mouse.move(0, 0);
      await audit('tableau de bord');
      await page.evaluate(() => { location.hash = '/entrant'; });
      await expect(page.getByRole('heading', { level: 1 })).toContainText('Courriers entrants');
      await audit('registre et états');
      const create = page.getByRole('button', { name: 'Nouveau courrier', exact: true });
      await create.click();
      const form = page.getByRole('dialog', { name: 'Enregistrer un courrier fictif', exact: true });
      await form.locator('button[type=submit]').click();
      await expect(form.getByRole('alert')).toBeVisible();
      await audit('formulaire et erreurs');
      await form.getByRole('button', { name: 'Fermer la fenêtre', exact: true }).click();
      await expect(create).toBeFocused();
      await expect(create).toBeInViewport({ ratio: 1 });
      const searchTrigger = page.getByRole('button', { name: 'Ouvrir la recherche globale', exact: true });
      await searchTrigger.click();
      const search = page.getByRole('dialog', { name: 'Recherche globale', exact: true });
      await search.getByRole('searchbox').fill('commission numerique');
      await expect(search.locator('.global-search-result').first()).toBeVisible();
      await audit('recherche');
      await search.locator('.global-search-result').first().click();
      const detail = page.getByRole('dialog', { name: 'Fiche de correspondance', exact: true });
      await expect(detail).toBeVisible();
      await audit('fiche après recherche');
      await detail.getByRole('button', { name: 'Fermer la fenêtre', exact: true }).click();
      await expect(searchTrigger).toBeFocused();
      await expect(searchTrigger).toBeInViewport({ ratio: 1 });
      await page.evaluate(() => { location.hash = '/analytics'; });
      await expect(page.getByRole('heading', { level: 1 })).toContainText('Synthèses');
      await audit('statistiques et graphiques');
      if (width === 390) {
        await page.setViewportSize({ width: 320, height: 760 });
        await audit('redistribution à 320 pixels CSS');
        await page.setViewportSize({ width, height: 844 });
      }
      await page.evaluate(() => { location.hash = '/settings'; });
      await expect(page.getByRole('heading', { level: 1 })).toContainText('Paramètres du pilote');
      await audit('paramètres et préférence de mouvement');
      await page.getByRole('combobox', { name: 'Animations de l’interface', exact: true }).selectOption('reduced');
      await audit('paramètres avec animations réduites');
      await info.attach('contrôles-accessibilité', { body: JSON.stringify(summaries, null, 2), contentType: 'application/json' });
    });
  }
}
