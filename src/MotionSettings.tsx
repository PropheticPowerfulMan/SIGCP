import { useEffect, useId, useState } from 'react';
import { isMotionPreference, MOTION_PREFERENCE_EVENT, MOTION_STORAGE_KEY, readMotionPreference, setMotionPreference } from './motion-preferences';

export function MotionSettings() {
  const id = useId();
  const [preference, setPreference] = useState(readMotionPreference);
  useEffect(() => {
    const changed = (event: Event) => {
      const value = (event as CustomEvent<unknown>).detail;
      setPreference(isMotionPreference(value) ? value : readMotionPreference());
    };
    const stored = (event: StorageEvent) => {
      if (event.key === MOTION_STORAGE_KEY || event.key === null) setPreference(readMotionPreference());
    };
    window.addEventListener(MOTION_PREFERENCE_EVENT, changed);
    window.addEventListener('storage', stored);
    return () => {
      window.removeEventListener(MOTION_PREFERENCE_EVENT, changed);
      window.removeEventListener('storage', stored);
    };
  }, []);
  return <div className="setting-row motion-setting-row">
    <div><label className="motion-setting-label" htmlFor={id}>Animations de l’interface</label>
      <p id={`${id}-hint`}>Des transitions et retours d’action adaptés à votre confort. La réduction des mouvements de votre appareil reste prioritaire.</p></div>
    <select id={id} aria-describedby={`${id}-hint`} value={preference} onChange={event => {
      const value = event.target.value;
      if (isMotionPreference(value)) { setPreference(value); setMotionPreference(value); }
    }}>
      <option value="system">Suivre le système</option>
      <option value="full">Animations complètes</option>
      <option value="reduced">Animations réduites</option>
    </select>
  </div>;
}
