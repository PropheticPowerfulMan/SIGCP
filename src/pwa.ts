/// <reference types="vite/client" />

export interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}
export interface PwaState {
  installed: boolean;
  canInstall: boolean;
  updateReady: boolean;
  updateApplying: boolean;
  updateRequiresReload: boolean;
  updateError: string;
  offline: boolean;
  shellReady: boolean;
  registrationError: boolean;
}

const listeners = new Set<() => void>();
const serverSnapshot: PwaState = { installed: false, canInstall: false, updateReady: false, updateApplying: false, updateRequiresReload: false, updateError: '', offline: false, shellReady: false, registrationError: false };
let state: PwaState = { ...serverSnapshot };
let initialized = false;
let deferredPrompt: InstallPromptEvent | null = null;
let registration: ServiceWorkerRegistration | null = null;
let registrationPromise: Promise<ServiceWorkerRegistration | null> | null = null;
let reloadRequested = false;
let updateTimeout: ReturnType<typeof setTimeout> | null = null;

function clearUpdateTimeout() {
  if (updateTimeout !== null) clearTimeout(updateTimeout);
  updateTimeout = null;
}

function failUpdate(message: string) {
  reloadRequested = false;
  clearUpdateTimeout();
  update({ updateApplying: false, updateError: message });
}

function update(next: Partial<PwaState>) {
  if (!Object.entries(next).some(([key, value]) => state[key as keyof PwaState] !== value)) return;
  state = { ...state, ...next };
  listeners.forEach(listener => listener());
}
export function getPwaState() { return state; }
export function getPwaServerState() { return serverSnapshot; }
export function subscribePwa(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; }

function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}
export function initializePwaEvents() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;
  update({ installed: isStandalone(), offline: !navigator.onLine });
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredPrompt = event as InstallPromptEvent;
    update({ canInstall: true });
  });
  window.addEventListener('appinstalled', () => { deferredPrompt = null; update({ installed: true, canInstall: false }); });
  window.addEventListener('online', () => update({ offline: false }));
  window.addEventListener('offline', () => update({ offline: true }));
  const display = window.matchMedia('(display-mode: standalone)');
  display.addEventListener?.('change', () => update({ installed: isStandalone() }));
}

/** Synchronous event dispatch preserves the browser's user activation. */
export function requestPwaInstall() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('imperium:request-install'));
}

export async function promptNativeInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  const event = deferredPrompt;
  if (!event) return 'unavailable';
  deferredPrompt = null;
  update({ canInstall: false });
  try {
    await event.prompt();
    const choice = await event.userChoice;
    if (choice.outcome === 'accepted') update({ installed: true });
    return choice.outcome;
  } catch { return 'unavailable'; }
}

/** Does not reload until the person confirms; a form can therefore finish first. */
export function applyPwaUpdate(): boolean {
  if (state.updateApplying) return true;
  if (state.updateRequiresReload) {
    update({ updateApplying: true, updateError: '' });
    window.location.reload();
    return true;
  }
  const worker = registration?.waiting;
  if (!worker || worker.state === 'redundant') {
    failUpdate('La mise à jour n’est plus prête. Reconnectez-vous au réseau puis réessayez la vérification.');
    return false;
  }
  reloadRequested = true;
  update({ updateApplying: true, updateError: '' });
  updateTimeout = setTimeout(() => failUpdate('L’activation prend plus de temps que prévu. Vos données sont conservées. Réessayez la mise à jour.'), 20_000);
  try { worker.postMessage({ type: 'SKIP_WAITING' }); return true; }
  catch { failUpdate('L’activation n’a pas abouti. Vos données sont conservées. Réessayez la mise à jour.'); return false; }
}

/** A ready, fully cached worker can activate offline; only discovery needs the network. */
export async function checkPwaUpdate(): Promise<void> {
  if (!registration) return;
  update({ updateError: '' });
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      registration.update(),
      new Promise<never>((_, reject) => { timeout = setTimeout(() => reject(new Error('Update check timeout')), 12_000); }),
    ]);
    if (registration.waiting) update({ updateReady: true });
  } catch {
    update({ updateError: navigator.onLine ? 'La vérification a échoué. Réessayez dans quelques instants.' : 'La vérification nécessite une connexion. La version déjà prête peut être installée hors connexion.' });
  } finally { if (timeout !== undefined) clearTimeout(timeout); }
}

export function registerPwa(): Promise<ServiceWorkerRegistration | null> {
  initializePwaEvents();
  if (!import.meta.env.PROD || !('serviceWorker' in navigator) || !window.isSecureContext) return Promise.resolve(null);
  if (registrationPromise) return registrationPromise;
  registrationPromise = (async () => {
    try {
      registration = await navigator.serviceWorker.register('/SIGCP/sw.js', { scope: '/SIGCP/', updateViaCache: 'none' });
      const observed = registration;
      let hadController = !!navigator.serviceWorker.controller;
      const showWaiting = () => {
        // A first installation briefly enters waiting too; it is not an update.
        if (observed.waiting && (hadController || observed.active)) update({ updateReady: true, updateError: '' });
      };
      showWaiting();
      const observeInstalling = (worker: ServiceWorker | null) => {
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'installed') {
            showWaiting();
            if (!navigator.serviceWorker.controller && observed.active) update({ shellReady: true });
          } else if (worker.state === 'redundant') {
            update({ registrationError: true, shellReady: !!observed.active });
            if (reloadRequested) failUpdate('La nouvelle version n’a pas pu être activée. La version actuelle reste disponible. Réessayez après reconnexion.');
          }
        });
      };
      observeInstalling(observed.installing);
      observed.addEventListener('updatefound', () => observeInstalling(observed.installing));
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        const controlled = !!navigator.serviceWorker.controller;
        update({ shellReady: controlled });
        if (reloadRequested) {
          clearUpdateTimeout();
          reloadRequested = false;
          window.location.reload();
        } else if (hadController && controlled) {
          // Another tab can activate the worker. Keep this old page blocked until its
          // own form is safe and the person confirms the final page reload.
          update({ updateReady: true, updateRequiresReload: true, updateApplying: false, updateError: '' });
        }
        hadController = controlled;
      });
      void navigator.serviceWorker.ready.then(ready => { if (ready.scope.endsWith('/SIGCP/')) update({ shellReady: true }); });
      let lastCheck = Date.now();
      const checkWhenVisible = () => {
        if (document.visibilityState === 'visible' && navigator.onLine && Date.now() - lastCheck > 60 * 1000) {
          lastCheck = Date.now();
          void observed.update().catch(() => {});
        }
      };
      document.addEventListener('visibilitychange', checkWhenVisible);
      window.addEventListener('focus', checkWhenVisible);
      window.addEventListener('online', () => { lastCheck = 0; checkWhenVisible(); });
      window.setInterval(checkWhenVisible, 5 * 60 * 1000);
      update({ shellReady: !!observed.active, registrationError: false });
      return observed;
    } catch {
      update({ registrationError: true, shellReady: false });
      return null;
    }
  })();
  return registrationPromise;
}

export function installationGuide(userAgent = navigator.userAgent) {
  if (/iPhone|iPad|iPod/i.test(userAgent) || (/Macintosh/i.test(userAgent) && navigator.maxTouchPoints > 1)) {
    return { platform: 'iPhone et iPad', steps: ['Ouvrez la démonstration dans Safari.', 'Touchez Partager, puis « Sur l’écran d’accueil » ou « Ajouter à l’écran d’accueil ».', 'Conservez le nom IMPERIUM RDC, activez « Ouvrir comme app » si proposé, puis touchez Ajouter.'] };
  }
  if (/Android/i.test(userAgent)) return { platform: 'Téléphone et tablette Android', steps: ['Ouvrez la démonstration dans Chrome ou Samsung Internet.', 'Ouvrez le menu du navigateur, puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».', 'Confirmez l’installation proposée. Le libellé et le type d’installation dépendent du navigateur et de l’appareil.'] };
  if (/Macintosh/i.test(userAgent) && /Safari/i.test(userAgent) && !/Chrome|Chromium|Edg/i.test(userAgent)) {
    return { platform: 'Mac avec Safari', steps: ['Sur macOS Sonoma ou une version ultérieure, ouvrez le menu Fichier de Safari.', 'Choisissez « Ajouter au Dock », puis confirmez le nom IMPERIUM RDC.', 'Sur une version plus ancienne, utilisez Chrome ou Edge pour installer la PWA.'] };
  }
  return { platform: 'Ordinateur Windows, macOS ou Linux', steps: ['Ouvrez la démonstration dans Chrome ou Edge.', 'Utilisez l’icône d’installation de la barre d’adresse ou l’option Installer dans le menu du navigateur.', 'Si aucune installation n’est proposée, gardez le site ouvert en ligne ou utilisez un navigateur compatible. Firefox desktop ne propose pas l’installation par manifeste.'] };
}

initializePwaEvents();
