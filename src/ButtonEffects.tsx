import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { MOTION_PREFERENCE_EVENT } from './motion-preferences';

type ActionFeedback = {
  id: number; host: HTMLElement; control: HTMLElement; left: number; top: number; width: number; height: number;
  radius: string; x: number; y: number; diameter: number; bright: boolean;
  pointerId?: number; pointerX?: number; pointerY?: number;
};

const actionSelector = 'button, a.presentation-download, a.presentation-preview, a.nav-item';
const feedbackLifetime = 720;

/** Decorative feedback only: native button contents, focus and activation stay intact. */
export function ButtonEffects() {
  const [feedback, setFeedback] = useState<ActionFeedback[]>([]);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const active = new Map<number, ActionFeedback>();
    const timers = new Map<number, number>();
    const recentlyPressed = new WeakMap<HTMLElement, number>();
    const presses = new Map<number | string, HTMLElement>();
    let sequence = 0;
    let mounted = true;

    function controlFor(target: EventTarget | null) {
      return target instanceof Element ? target.closest<HTMLElement>(actionSelector) : null;
    }
    function blocked(control: HTMLElement) {
      return control.matches(':disabled, [aria-disabled="true"], [aria-busy="true"]') ||
        Boolean(control.closest('[inert], fieldset[disabled], [aria-busy="true"]'));
    }
    function publish() { if (mounted) setFeedback(Array.from(active.values())); }
    function remove(id: number) {
      const timer = timers.get(id);
      if (timer !== undefined) window.clearTimeout(timer);
      timers.delete(id);
      if (active.delete(id)) publish();
    }
    function endPress(key: number | string) {
      const control = presses.get(key);
      presses.delete(key);
      if (control && ![...presses.values()].includes(control)) delete control.dataset.actionPressed;
    }
    function beginPress(control: HTMLElement, key: number | string) {
      if (reducedMotion.matches || document.documentElement.dataset.motion === 'reduced' || blocked(control) || control.closest('[data-effects="off"]') || control.classList.contains('mobile-backdrop')) return;
      endPress(key);
      presses.set(key, control);
      control.dataset.actionPressed = '';
    }
    function clear() {
      for (const key of presses.keys()) endPress(key);
      const hadFeedback = active.size > 0;
      for (const timer of timers.values()) window.clearTimeout(timer);
      timers.clear(); active.clear();
      if (hadFeedback) publish();
    }
    function show(control: HTMLElement, pointer?: PointerEvent) {
      recentlyPressed.set(control, performance.now());
      if (reducedMotion.matches || document.documentElement.dataset.motion === 'reduced' || blocked(control) || control.closest('[data-effects="off"]') || control.classList.contains('mobile-backdrop')) return;
      const bounds = control.getBoundingClientRect();
      if (bounds.width <= 0 || bounds.height <= 0) return;
      const id = ++sequence;
      const diameter = Math.hypot(bounds.width, bounds.height) * 2;
      const point = (value: number, maximum: number) => Math.max(0, Math.min(maximum, value));
      const x = pointer ? point(pointer.clientX - bounds.left, bounds.width) : bounds.width / 2;
      const y = pointer ? point(pointer.clientY - bounds.top, bounds.height) : bounds.height / 2;
      const host = control.closest<HTMLDialogElement>('dialog[open]') ?? document.body;
      const effect: ActionFeedback = {
        id, host, control, left: bounds.left, top: bounds.top, width: bounds.width, height: bounds.height,
        radius: getComputedStyle(control).borderRadius, x, y, diameter,
        bright: Boolean(control.closest('.sidebar')) || control.matches('.primary, .login-enter, .hero-button') || document.documentElement.dataset.theme === 'dark',
        ...(pointer ? { pointerId: pointer.pointerId, pointerX: pointer.clientX, pointerY: pointer.clientY } : {}),
      };
      // The queue stays bounded even during rapid repeated interactions.
      if (active.size >= 6) remove(active.keys().next().value!);
      active.set(id, effect);
      timers.set(id, window.setTimeout(() => remove(id), feedbackLifetime));
      publish();
    }
    function layoutTransition(event: TransitionEvent) {
      if (event.target instanceof Element && event.target.matches('.sidebar,.workspace') && /^(width|margin-left|transform|padding)/.test(event.propertyName)) clear();
    }
    function pointerDown(event: PointerEvent) {
      if (event.button !== 0 || !event.isPrimary || event.defaultPrevented) return;
      const control = controlFor(event.target);
      if (control) { beginPress(control, event.pointerId); show(control, event); }
    }
    function pointerUp(event: PointerEvent) { endPress(event.pointerId); }
    function cancelPointer(event: PointerEvent) {
      endPress(event.pointerId);
      for (const effect of active.values()) if (effect.pointerId === event.pointerId) remove(effect.id);
    }
    function pointerMove(event: PointerEvent) {
      if (event.pointerType !== 'touch') return;
      for (const effect of active.values()) {
        if (effect.pointerId === event.pointerId && Math.hypot(event.clientX - effect.pointerX!, event.clientY - effect.pointerY!) > 12) { endPress(event.pointerId); remove(effect.id); }
      }
    }
    function keyDown(event: KeyboardEvent) {
      if (event.repeat || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || !['Enter', ' '].includes(event.key)) return;
      const control = controlFor(event.target);
      if (control) { beginPress(control, `key:${event.key}`); show(control); }
    }
    function keyUp(event: KeyboardEvent) { endPress(`key:${event.key}`); }
    function visibility() { if (document.hidden) clear(); }
    function click(event: MouseEvent) {
      const control = controlFor(event.target);
      if (!control) return;
      // Respect explicit pending/disabled states before React receives an action.
      if (blocked(control)) { event.preventDefault(); event.stopPropagation(); return; }
      // Assistive activation can click without a preceding pointer or key event.
      if (event.detail === 0 && performance.now() - (recentlyPressed.get(control) ?? -Infinity) > 250) show(control);
    }

    // A portal must not outlive the control removed by navigation or a dialog close.
    const removedControls = new MutationObserver(() => {
      for (const effect of active.values()) if (!effect.control.isConnected) remove(effect.id);
      for (const [key, control] of presses) if (!control.isConnected) endPress(key);
    });
    removedControls.observe(document.getElementById('root') ?? document.body, { childList: true, subtree: true });
    document.addEventListener('transitionrun', layoutTransition, true);
    window.addEventListener(MOTION_PREFERENCE_EVENT, clear);
    document.addEventListener('pointerdown', pointerDown, true);
    document.addEventListener('pointerup', pointerUp, true);
    document.addEventListener('pointermove', pointerMove, { capture: true, passive: true });
    document.addEventListener('pointercancel', cancelPointer, true);
    document.addEventListener('keydown', keyDown, true);
    document.addEventListener('keyup', keyUp, true);
    document.addEventListener('click', click, true);
    window.addEventListener('scroll', clear, { capture: true, passive: true });
    window.addEventListener('resize', clear, { passive: true });
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', visibility);
    reducedMotion.addEventListener('change', clear);
    return () => {
      mounted = false;
      for (const key of presses.keys()) endPress(key);
      for (const timer of timers.values()) window.clearTimeout(timer);
      active.clear(); timers.clear();
      removedControls.disconnect();
      document.removeEventListener('transitionrun', layoutTransition, true);
      window.removeEventListener(MOTION_PREFERENCE_EVENT, clear);
      document.removeEventListener('pointerdown', pointerDown, true);
      document.removeEventListener('pointerup', pointerUp, true);
      document.removeEventListener('pointermove', pointerMove, true);
      document.removeEventListener('pointercancel', cancelPointer, true);
      document.removeEventListener('keydown', keyDown, true);
      document.removeEventListener('keyup', keyUp, true);
      document.removeEventListener('click', click, true);
      window.removeEventListener('scroll', clear, true);
      window.removeEventListener('resize', clear);
      window.removeEventListener('blur', clear);
      document.removeEventListener('visibilitychange', visibility);
      reducedMotion.removeEventListener('change', clear);
    };
  }, []);

  return <>{feedback.filter(effect => effect.host.isConnected && (!(effect.host instanceof HTMLDialogElement) || effect.host.open)).map(effect => createPortal(
    <span className={`action-effect ${effect.bright ? 'action-effect-bright' : ''}`} data-action-effect="" aria-hidden="true" style={{ left: effect.left, top: effect.top, width: effect.width, height: effect.height, borderRadius: effect.radius }}>
      <span className="action-effect-wave" style={{ width: effect.diameter, height: effect.diameter, left: effect.x - effect.diameter / 2, top: effect.y - effect.diameter / 2 }} />
    </span>, effect.host, String(effect.id),
  ))}</>;
}
