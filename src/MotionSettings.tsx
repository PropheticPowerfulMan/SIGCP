import { useEffect, useId, useState } from 'react';
import { Play, Sparkles } from 'lucide-react';
import { isMotionPreference, MOTION_PREFERENCE_EVENT, MOTION_PREVIEW_EVENT, MOTION_STORAGE_KEY, readMotionPreference, setMotionPreference } from './motion-preferences';

export function MotionSettings() {
  const id = useId();
  const [preference, setPreference] = useState(readMotionPreference);
  const [systemReduced, setSystemReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [forcedColors, setForcedColors] = useState(() => matchMedia('(forced-colors: active)').matches);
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
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const forced = matchMedia('(forced-colors: active)');
    const mediaChanged = () => { setSystemReduced(reduced.matches); setForcedColors(forced.matches); };
    mediaChanged();
    reduced.addEventListener('change', mediaChanged);
    forced.addEventListener('change', mediaChanged);
    return () => {
      window.removeEventListener(MOTION_PREFERENCE_EVENT, changed);
      window.removeEventListener('storage', stored);
      reduced.removeEventListener('change', mediaChanged);
      forced.removeEventListener('change', mediaChanged);
    };
  }, []);
  const quiet = systemReduced || forcedColors || preference === 'reduced';
  const status = forcedColors ? 'Mouvements réduits en couleurs forcées' : systemReduced ? 'Mouvements réduits par votre appareil' : preference === 'reduced' ? 'Animations réduites' : 'Animations actives';
  return <div className="setting-row motion-setting-row">
    <div><label className="motion-setting-label" htmlFor={id}>Animations de l’interface</label>
      <p id={`${id}-hint`}>Retours de pression, panneaux et graphiques animés. La réduction des mouvements de votre appareil reste prioritaire.</p>
      <p className="motion-status" data-testid="motion-status" role="status"><Sparkles size={16} aria-hidden="true"/>{status}</p>
      <div className="motion-preview">
        <div className="motion-preview-visual" aria-hidden="true"><Sparkles size={21}/><span><i className="motion-preview-bar"/><i className="motion-preview-bar"/><i className="motion-preview-bar"/></span></div>
        <button type="button" className="secondary" disabled={quiet} aria-describedby={`${id}-hint`} onClick={() => window.dispatchEvent(new Event(MOTION_PREVIEW_EVENT))}><Play size={16} aria-hidden="true"/>Prévisualiser les effets</button>
      </div>
    </div>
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
