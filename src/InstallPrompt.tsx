import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Download, LoaderCircle, MonitorSmartphone, RefreshCw, Share2, ShieldCheck, WifiOff } from 'lucide-react';
import { Modal, Notice } from './ui';
import { applyPwaUpdate, checkPwaUpdate, getPwaServerState, getPwaState, initializePwaEvents, installationGuide, promptNativeInstall, subscribePwa, type PwaState } from './pwa';
import './pwa.css';
import { APP_VERSION } from './version';

export interface InstallPromptProps { compact?: boolean; className?: string; updateBlocked?: boolean; }

/** Shared real update check, also suitable for the Settings page. */
export function PwaUpdateCheck() {
  const pwa = useSyncExternalStore(subscribePwa, getPwaState, getPwaServerState);
  const messageId = useId();
  return <div className="pwa-update-check">
    <button className="secondary" type="button" disabled={pwa.updateChecking || pwa.updateApplying} aria-busy={pwa.updateChecking} aria-describedby={messageId} onClick={() => { void checkPwaUpdate(); }}>
      {pwa.updateChecking ? <LoaderCircle size={17} className="button-spinner" aria-hidden="true" /> : <RefreshCw size={17} aria-hidden="true" />}
      {pwa.updateChecking ? 'Vérification…' : 'Vérifier les mises à jour'}
    </button>
    <p id={messageId} className={pwa.updateError ? 'pwa-check-status pwa-check-error' : 'pwa-check-status'} role="status" aria-atomic="true">{pwa.updateError || pwa.updateMessage || `Version actuelle ${APP_VERSION}. Vous pouvez rechercher une mise à jour sans effacer vos dossiers.`}</p>
  </div>;
}

function UpdateDialog({ pwa, blocked, onReturnToForm }: { pwa: PwaState; blocked: boolean; onReturnToForm: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const titleId = useId(), descriptionId = useId();
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    element.showModal();
    heading.current?.focus({ preventScroll: true });
    return () => {
      element.close();
      queueMicrotask(() => { if (previous?.isConnected && !previous.closest('[inert]')) previous.focus({ preventScroll: true }); });
    };
  }, []);
  const busy = pwa.updateApplying || pwa.updateChecking;
  return createPortal(<dialog ref={dialog} className="modal pwa-update-dialog" aria-labelledby={titleId} aria-describedby={descriptionId} onCancel={event => event.preventDefault()}>
    <span className="pwa-update-national-strip" aria-hidden="true" />
    <span className="rdc-watermark rdc-window-watermark" aria-hidden="true" />
    <div className="pwa-update-content">
      <div className="pwa-update-identity"><img src="/SIGCP/brand/emblem-presidence.jpg" alt="" width="72" height="72" /><span>IMPERIUM RDC<small>Version actuelle {APP_VERSION}</small></span></div>
      <span className="pwa-update-label"><RefreshCw size={15} aria-hidden="true" />Mise à jour requise</span>
      <h2 id={titleId} ref={heading} tabIndex={-1}>Une nouvelle version est prête</h2>
      <p id={descriptionId}>{pwa.updateRequiresReload ? 'La nouvelle version a été activée dans un autre onglet. Rechargez cet espace pour continuer avec la même version.' : 'La nouvelle version est téléchargée et prête. Mettez à jour cet espace pour profiter des dernières améliorations et continuer.'}</p>
      <div className="pwa-update-preserved"><ShieldCheck size={21} aria-hidden="true" /><p>Vos dossiers enregistrés et vos préférences locales sont conservés. L’application sera rechargée.</p></div>
      {blocked && <Notice>Un formulaire est ouvert. Terminez et enregistrez votre saisie avant la mise à jour. Cette fenêtre reviendra automatiquement dès que la saisie sera enregistrée ou fermée.</Notice>}
      {pwa.offline && <p className="pwa-update-offline"><WifiOff size={17} aria-hidden="true" />La version déjà prête peut être activée hors connexion.</p>}
      {pwa.updateError && <p className="pwa-update-error" role="alert">{pwa.updateError}</p>}
      <div className="pwa-update-actions">
        {blocked && <button className="primary" type="button" onClick={onReturnToForm}>Terminer ma saisie</button>}
        {!blocked && <button className="primary pwa-apply-update" type="button" disabled={busy} aria-busy={pwa.updateApplying} onClick={() => applyPwaUpdate()}>{pwa.updateApplying ? <LoaderCircle size={20} className="button-spinner" aria-hidden="true" /> : <RefreshCw size={20} aria-hidden="true" />}{pwa.updateApplying ? 'Mise à jour en cours…' : 'Mettre à jour maintenant'}</button>}
        {pwa.updateError && <button className="secondary" type="button" disabled={busy} aria-busy={pwa.updateChecking} onClick={() => { void checkPwaUpdate(); }}>{pwa.updateChecking ? <LoaderCircle size={17} className="button-spinner" aria-hidden="true" /> : <RefreshCw size={17} aria-hidden="true" />}{pwa.updateChecking ? 'Vérification…' : 'Vérifier à nouveau'}</button>}
      </div>
      <p className="pwa-update-footnote" role="status">{pwa.updateApplying ? 'Activation de la version prête. Ne fermez pas cette fenêtre.' : 'Une fois la mise à jour appliquée, vous retrouverez votre espace de travail.'}</p>
    </div>
  </dialog>, document.body);
}

export function InstallPrompt({ compact = false, className = '', updateBlocked = false }: InstallPromptProps) {
  const pwa = useSyncExternalStore(subscribePwa, getPwaState, getPwaServerState);
  const [guideOpen, setGuideOpen] = useState(false);
  const [updateDeferredForForm, setUpdateDeferredForForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const installing = useRef(false);
  const [message, setMessage] = useState('');
  const guide = installationGuide();
  const nativeInstalling = busy && installing.current;
  const updating = pwa.updateApplying;

  useEffect(() => {
    if (!updateBlocked) setUpdateDeferredForForm(false);
  }, [updateBlocked]);
  useEffect(() => { if (pwa.updateReady) setGuideOpen(false); }, [pwa.updateReady]);

  async function install() {
    if (installing.current) return;
    setMessage('');
    if (!getPwaState().canInstall) { setGuideOpen(true); return; }
    installing.current = true;
    setBusy(true);
    try {
      const result = await promptNativeInstall();
      if (result === 'unavailable') setGuideOpen(true);
      else if (result === 'dismissed') setMessage('Installation annulée. Vous pouvez la relancer quand vous le souhaitez.');
      else setMessage('Installation acceptée par le navigateur.');
    } finally { installing.current = false; setBusy(false); }
  }

  useEffect(() => {
    initializePwaEvents();
    const requested = () => { void install(); };
    window.addEventListener('imperium:request-install', requested);
    return () => window.removeEventListener('imperium:request-install', requested);
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(''), 6500);
    return () => window.clearTimeout(timer);
  }, [message]);

  return <div className={'pwa-control ' + className}>
    {pwa.offline && <span className="pwa-offline" role="status"><WifiOff size={15} /><span>{pwa.shellReady ? 'Hors connexion · pilote local' : 'Connexion indisponible'}</span></span>}
    {pwa.installed ? <span className="pwa-installed" role="status" aria-label="Application installée sur cet appareil" title="Cette application est installée sur cet appareil"><CheckCircle2 size={16} />{!compact && 'Application installée'}</span> : <button className="pwa-install-button" type="button" data-testid="pwa-install" onClick={() => { void install(); }} disabled={busy} aria-busy={nativeInstalling} aria-label={nativeInstalling ? 'Installation d’IMPERIUM RDC en cours' : 'Installer IMPERIUM RDC sur cet appareil'}>{nativeInstalling ? <LoaderCircle size={16} className="button-spinner" aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}<span>{nativeInstalling ? 'Installation…' : compact ? 'Installer' : 'Installer l’application'}</span></button>}
    {pwa.updateReady && <button className="pwa-update-button" type="button" onClick={() => setUpdateDeferredForForm(false)} disabled={busy || updating} aria-busy={updating} aria-label={updating ? 'Mise à jour en cours' : 'Une nouvelle version est disponible'}>{updating ? <LoaderCircle size={15} className="button-spinner" aria-hidden="true" /> : <RefreshCw size={15} aria-hidden="true" />}<span>{updating ? 'Mise à jour…' : 'Mise à jour requise'}</span></button>}
    {message && <span className="pwa-feedback" role="status">{message}</span>}
    {guideOpen && <Modal title="Installer IMPERIUM RDC" onClose={() => setGuideOpen(false)}>
      <div className="pwa-guide-heading"><span><MonitorSmartphone size={28} /></span><div><h3>Votre espace, à portée de main.</h3><p>Une icône dédiée et une fenêtre adaptée à votre appareil.</p></div></div>
      <div className="pwa-platform"><Share2 size={17} /><strong>{guide.platform}</strong></div>
      <ol className="pwa-guide-steps">{guide.steps.map((step, index) => <li key={step}><span>{index + 1}</span><p>{step}</p></li>)}</ol>
      <Notice>La possibilité d’installer dépend de votre navigateur et de votre système. Après une première ouverture en ligne, la coque du pilote peut fonctionner hors connexion. Les courriers et les journaux restent locaux ; aucune donnée réelle ne doit être saisie.</Notice>
      {pwa.registrationError && <Notice danger>La préparation hors connexion n’a pas abouti sur ce navigateur. Vérifiez la connexion puis rouvrez la version publiée avant de l’utiliser hors ligne.</Notice>}
      <div className="pwa-guide-update"><h3>Version et mises à jour</h3><PwaUpdateCheck /></div>
      <div className="form-actions"><button className="primary" type="button" onClick={() => setGuideOpen(false)}>J’ai compris</button></div>
    </Modal>}
    {pwa.updateReady && (!updateBlocked || !updateDeferredForForm) && <UpdateDialog pwa={pwa} blocked={updateBlocked} onReturnToForm={() => setUpdateDeferredForForm(true)} />}
  </div>;
}
export default InstallPrompt;
