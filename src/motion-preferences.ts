export type MotionPreference = 'system' | 'full' | 'reduced';
export const MOTION_STORAGE_KEY = 'imperium-motion';
export const MOTION_PREFERENCE_EVENT = 'imperium-motion-preference';
export const MOTION_PREVIEW_EVENT = 'imperium-motion-preview';

export function isMotionPreference(value: unknown): value is MotionPreference {
  return value === 'system' || value === 'full' || value === 'reduced';
}

export function readMotionPreference(): MotionPreference {
  try {
    const value = localStorage.getItem(MOTION_STORAGE_KEY);
    return isMotionPreference(value) ? value : 'system';
  } catch { return 'system'; }
}

export function setMotionPreference(value: MotionPreference) {
  try { localStorage.setItem(MOTION_STORAGE_KEY, value); } catch { /* The current page can still honour the choice. */ }
  window.dispatchEvent(new CustomEvent(MOTION_PREFERENCE_EVENT, { detail: value }));
}
