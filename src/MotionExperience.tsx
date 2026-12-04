import { useLayoutEffect } from 'react';
import { isMotionPreference, MOTION_PREFERENCE_EVENT, MOTION_PREVIEW_EVENT, MOTION_STORAGE_KEY, readMotionPreference } from './motion-preferences';

const surfaces = '.login-access-inner,.login-vision-content,main .hero,main .panel,main .filter-panel,.mail-card,.kanban-card,.advanced-filters,.presentation-feedback:not([role=alert]),.motion-preview-visual';
const graphics = '.trend-bar,.service-fill,.completion-ring,.metric>strong,.metric-icon,.badge .status-dot,.motion-preview-bar';
const emphasis = '.modal[open],.notification-panel,.form-errors,.login-error,.presentation-error';
const candidates = `${surfaces},${graphics},${emphasis}`;
const ease = 'cubic-bezier(.2,.75,.25,1)';

/** Cosmetic, bounded motion. Data, DOM identity, focus and action timing stay native. */
export function MotionExperience() {
  useLayoutEffect(() => {
    const root = document.getElementById('root');
    if (!root) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const forced = matchMedia('(forced-colors: active)');
    const printMedia = matchMedia('print');
    let printing = printMedia.matches;
    let preference = readMotionPreference();
    let quiet = true;
    let disposed = false;
    let frame = 0;
    let resetScene = false;
    let seen = new WeakSet<Element>();
    const owned = new Map<Animation, HTMLElement>();
    const watched = new Set<Element>();
    const inView = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
      let order = 0;
      for (const entry of entries) {
        if (!entry.target.isConnected || entry.isIntersecting) {
          inView?.unobserve(entry.target);
          watched.delete(entry.target);
          if (entry.target.isConnected) reveal(entry.target as HTMLElement, Math.min(order++, 5) * 40);
        }
      }
    }, { threshold: .06 }) : null;

    function play(element: HTMLElement, frames: Keyframe[], duration: number, delay = 0) {
      if (quiet || printing || printMedia.matches || disposed || typeof element.animate !== 'function') return;
      try {
        const animation = element.animate(frames, { duration, delay, easing: ease, fill: 'none' });
        animation.id = 'imperium-motion';
        owned.set(animation, element);
        element.dataset.motionEntering = '';
        const done = () => {
          owned.delete(animation);
          if (![...owned.values()].includes(element)) delete element.dataset.motionEntering;
        };
        animation.onfinish = done;
        animation.oncancel = done;
      } catch { /* Unsupported cosmetic effects leave the final CSS fully visible. */ }
    }

    function reveal(element: HTMLElement, delay = 0) {
      if (quiet || printing || printMedia.matches || disposed || !element.isConnected || element.closest('[inert]')) return;
      if (element.matches(emphasis)) {
        // Never transform the dialog host: its fixed feedback portals use viewport coordinates.
        const style = getComputedStyle(element);
        const error = element.matches('.form-errors,.login-error,.presentation-error');
        const start = error ? `0 0 0 3px color-mix(in srgb, ${style.color} 20%, transparent)` : '0 0 0 0 transparent';
        play(element, [{ boxShadow: start }, { boxShadow: style.boxShadow }], error ? 320 : 220);
        return;
      }
      if (element.contains(document.activeElement)) return;
      if (element.matches('.trend-bar')) {
        play(element, [{ transform: 'scaleY(.04)' }, { transform: 'scaleY(1)' }], 900, delay);
      } else if (element.matches('.service-fill,.motion-preview-bar')) {
        play(element, [{ transform: 'scaleX(.04)' }, { transform: 'scaleX(1)' }], 900, delay);
      } else if (element.matches('.completion-ring,.metric-icon,.badge .status-dot')) {
        play(element, [{ transform: 'scale(.82)' }, { transform: 'scale(1)' }], 480, delay);
      } else if (!element.closest('dialog')) {
        const distance = element.matches('.metric>strong') ? 6 : 18;
        play(element, [{ transform: `translateY(${distance}px)` }, { transform: 'translateY(0)' }], 480, delay);
      }
    }

    function sweep() {
      frame = 0;
      pruneDetached();
      if (quiet || printing || printMedia.matches || disposed || document.hidden) return;
      if (resetScene) {
        resetScene = false;
        stop();
        inView?.disconnect();
        watched.clear();
        seen = new WeakSet<Element>();
      }
      // Read layout together, before starting animations; offscreen content stays fully visible.
      const fresh = [...root!.querySelectorAll<HTMLElement>(candidates)]
        .filter(element => !seen.has(element))
        .map(element => ({ element, bounds: element.getBoundingClientRect() }));
      let order = 0;
      for (const { element, bounds } of fresh) {
        if (!bounds.width || !bounds.height || element.closest('[inert]')) continue;
        seen.add(element);
        if (bounds.bottom > 0 && bounds.top < innerHeight && bounds.right > 0 && bounds.left < innerWidth) reveal(element, Math.min(order++, 5) * 40);
        else if (inView) { watched.add(element); inView.observe(element); }
      }
    }
    function schedule() {
      if (!frame && !quiet && !disposed) frame = requestAnimationFrame(sweep);
    }
    function stop() {
      for (const [animation, element] of owned) {
        animation.cancel();
        delete element.dataset.motionEntering;
      }
      owned.clear();
    }
    function pruneDetached() {
      for (const element of watched) if (!element.isConnected) {
        inView?.unobserve(element); watched.delete(element);
      }
      for (const [animation, element] of owned) if (!element.isConnected) {
        animation.cancel(); owned.delete(animation); delete element.dataset.motionEntering;
      }
    }
    function mode() {
      quiet = preference === 'reduced' || reduced.matches || forced.matches;
      document.documentElement.dataset.motion = quiet ? 'reduced' : 'full';
      if (frame) { cancelAnimationFrame(frame); frame = 0; }
      stop(); inView?.disconnect(); watched.clear(); seen = new WeakSet<Element>();
      if (!quiet) sweep();
    }
    function chosen(event: Event) {
      const value = (event as CustomEvent<unknown>).detail;
      preference = isMotionPreference(value) ? value : readMotionPreference();
      mode();
    }
    function preview() { resetScene = true; schedule(); }
    function stored(event: StorageEvent) {
      if (event.key === MOTION_STORAGE_KEY || event.key === null) { preference = readMotionPreference(); mode(); }
    }
    function visibility() {
      if (document.hidden) stop();
      else schedule();
    }
    function beforePrint() { printing = true; stop(); }
    function afterPrint() { printing = false; schedule(); }
    function printedMedia() {
      printing = printMedia.matches;
      if (printing) stop(); else schedule();
    }
    function steady(event: Event) {
      if (!(event.target instanceof Element)) return;
      // Finish every moving ancestor, including a card inside an entering panel.
      for (const [animation, element] of owned) {
        if (element.contains(event.target)) animation.finish();
      }

    }

    const changes = new MutationObserver(records => {
      pruneDetached();
      if (records.some(record => record.type === 'attributes' && record.attributeName === 'data-motion-route')) resetScene = true;
      schedule();
    });
    changes.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['open', 'data-motion-route'] });
    window.addEventListener('pointerdown', steady, true);
    window.addEventListener('focusin', steady, true);
    window.addEventListener(MOTION_PREFERENCE_EVENT, chosen);
    window.addEventListener(MOTION_PREVIEW_EVENT, preview);
    window.addEventListener('storage', stored);
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('beforeprint', beforePrint);
    window.addEventListener('afterprint', afterPrint);
    printMedia.addEventListener('change', printedMedia);
    reduced.addEventListener('change', mode);
    forced.addEventListener('change', mode);
    mode();
    return () => {
      disposed = true;
      if (frame) cancelAnimationFrame(frame);
      changes.disconnect(); inView?.disconnect(); watched.clear(); stop();
      window.removeEventListener('pointerdown', steady, true);
      window.removeEventListener('focusin', steady, true);
      window.removeEventListener(MOTION_PREFERENCE_EVENT, chosen);
      window.removeEventListener(MOTION_PREVIEW_EVENT, preview);
      window.removeEventListener('storage', stored);
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('beforeprint', beforePrint);
      window.removeEventListener('afterprint', afterPrint);
      printMedia.removeEventListener('change', printedMedia);
      reduced.removeEventListener('change', mode);
      forced.removeEventListener('change', mode);
    };
  }, []);
  return null;
}
