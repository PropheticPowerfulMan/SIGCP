import { useEffect, useRef, useState } from 'react';
import { institutions, makeSeed, type InstitutionId, type Mail } from './domain.ts';
import { changeRegistry, mailKey, prepareRegistryReset, readRegistryView, type RegistryView } from './registry.ts';

function load(id: InstitutionId): RegistryView {
  try { return readRegistryView(id); }
  catch {
    return {
      id, items: makeSeed(new Date(), id), revision: 'storage-unavailable',
      error: 'Le stockage du navigateur est inaccessible. Les modifications ne pourront pas être conservées.',
    };
  }
}

export function useRegistry(institutionId: InstitutionId) {
  const [state, setState] = useState(() => ({ view: load(institutionId), message: '' }));
  const reset = useRef<ReturnType<typeof prepareRegistryReset> | null>(null);
  const view = state.view.id === institutionId ? state.view : load(institutionId);

  useEffect(() => {
    function sync() {
      // Read the latest state, even when several storage events arrived together.
      const latest = load(institutionId);
      setState(previous => {
        if (previous.view.id !== institutionId) return { view: latest, message: '' };
        if (previous.view.revision === latest.revision) return previous;
        return { view: latest, message: latest.error ? '' : 'Registre actualisé après une modification dans un autre onglet.' };
      });
    }
    function changed(event: StorageEvent) {
      if (event.key !== null && event.key !== mailKey(institutionId) && event.key !== mailKey(institutions[0].id)) return;
      sync();
    }
    const resume = () => { if (document.visibilityState === 'visible') sync(); };
    window.addEventListener('storage', changed);
    window.addEventListener('pageshow', sync);
    document.addEventListener('visibilitychange', resume);
    sync();
    return () => {
      reset.current = null;
      window.removeEventListener('storage', changed);
      window.removeEventListener('pageshow', sync);
      document.removeEventListener('visibilitychange', resume);
    };
  }, [institutionId]);

  function message(text: string) {
    setState(previous => ({ ...previous, message: text }));
  }
  function apply(base: RegistryView, change: Parameters<typeof changeRegistry>[1]) {
    try {
      const result = changeRegistry(base, change);
      setState({
        view: result.view,
        message: result.ok ? '' : change.kind === 'reset'
          ? 'Réinitialisation annulée. Un autre onglet a modifié les dossiers ou les échanges. Vérifiez les données avant de confirmer à nouveau.'
          : 'Enregistrement annulé. Un autre onglet a modifié le registre. Les dossiers ont été actualisés. Vérifiez votre saisie et réessayez.',
      });
      return result.ok;
    } catch {
      message(change.kind === 'reset'
        ? 'La réinitialisation a échoué. Vérifiez le stockage de ce navigateur.'
        : 'Enregistrement impossible. Vérifiez les données et le stockage de ce navigateur, puis réessayez.');
      return false;
    }
  }
  function commitItems(next: Mail[]) {
    if (view.error) { message('Réparez le registre local avant de modifier les dossiers.'); return false; }
    return apply(view, { kind: 'save', items: next });
  }
  function beginReset() {
    try { reset.current = prepareRegistryReset(view); }
    catch { reset.current = null; message('Le stockage du navigateur est inaccessible.'); }
  }
  function resetItems() {
    const pending = reset.current;
    reset.current = null;
    if (!pending || pending.view.id !== institutionId) {
      message('Réinitialisation annulée. Vérifiez le stockage et ouvrez à nouveau la confirmation.');
      return false;
    }
    return apply(pending.view, pending.change);
  }
  return { items: view.items, storageError: view.error, commitItems, beginReset, resetItems, syncMessage: state.view.id === institutionId ? state.message : '' };
}
