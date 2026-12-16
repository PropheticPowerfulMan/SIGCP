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
  updateChecking: boolean;
  updateMessage: string;
  offline: boolean;
  shellReady: boolean;
  registrationError: boolean;
}

const listeners = new Set<() => void>();
const serverSnapshot: PwaState = { installed: false, canInstall: false, updateReady: false, updateApplying: false, updateRequiresReload: false, updateError: '', updateChecking: false, updateMessage: '', offline: false, shellReady: false, registrationError: false };
let state: PwaState = { ...serverSnapshot };
let initialized = false;
let deferredPrompt: InstallPromptEvent | null = null;
let registration: ServiceWorkerRegistration | null = null;
let registrationPromise: Promise<ServiceWorkerRegistration | null> | null = null;
let reloadRequested = false;
let updateTimeout: ReturnType<typeof setTimeout> | null = null;
let checkPromise: Promise<void> | null = null;
let nativeCheck: Promise<void> | null = null;
let checkNeedsFeedback = false;
let lastCheck = 0;
let syncRegistration: (() => void) | null = null;
let readyWorker: ServiceWorker | null = null;
let controllerListenerInstalled = false;
let currentController: ServiceWorker | null = null;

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
  window.addEventListener('online', () => {
    update({ offline: false });
    if (!registration) void registerPwa();
  });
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
  const worker = registration?.waiting ?? readyWorker;
  if (worker?.state === 'activated') {
    update({ updateApplying: true, updateRequiresReload: true, updateError: '' });
    window.location.reload();
    return true;
  }
  if (!worker || worker.state === 'redundant') {
    syncRegistration?.();
    failUpdate('La mise à jour n’est plus prête. Reconnectez-vous au réseau puis réessayez la vérification.');
    return false;
  }
  reloadRequested = true;
  update({ updateApplying: true, updateError: '' });
  updateTimeout = setTimeout(() => failUpdate('L’activation prend plus de temps que prévu. Vos données sont conservées. Réessayez la mise à jour.'), 20_000);
  // Another tab may already be activating the complete worker. Wait for its
  // controllerchange after this tab's explicit confirmation instead of racing it.
  if (worker.state === 'activating') return true;
  try { worker.postMessage({ type: 'SKIP_WAITING' }); return true; }
  catch { failUpdate('L’activation n’a pas abouti. Vos données sont conservées. Réessayez la mise à jour.'); return false; }
}

/** A ready, fully cached worker can activate offline; only discovery needs the network. */
export function checkPwaUpdate(): Promise<void> { return runUpdateCheck(true); }

function runUpdateCheck(notify: boolean): Promise<void> {
  if (notify) {
    checkNeedsFeedback = true;
    update({ updateChecking: true, updateError: '', updateMessage: 'Vérification de la version disponible…' });
  }
  if (checkPromise) return checkPromise;
  const operation = (async () => {
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let message = '', error = '';
    try {
      const observed = registration ?? await registerPwa();
      if (!observed) {
        message = 'La vérification des mises à jour n’est pas disponible sur ce navigateur ou cet aperçu.';
        return;
      }
      syncRegistration?.();
      if (!navigator.onLine) {
        if (state.updateReady) message = 'La version prête peut être activée hors connexion.';
        else error = 'Reconnectez-vous au réseau pour rechercher une nouvelle version.';
        return;
      }
      lastCheck = Date.now();
      // A UI timeout does not cancel the browser's request. Keep that same request
      // until it really settles so a retry/focus/poll cannot launch duplicates.
      if (!nativeCheck) {
        const request = observed.update().then(() => {}).finally(() => { if (nativeCheck === request) nativeCheck = null; });
        nativeCheck = request;
      }
      await Promise.race([
        nativeCheck,
        new Promise<never>((_, reject) => { timeout = setTimeout(() => reject(new Error('Update check timeout')), 12_000); }),
      ]);
      syncRegistration?.();
      message = state.updateReady ? 'Une nouvelle version est prête.' : observed.installing ? 'Une version est en cours de préparation. La fenêtre de mise à jour apparaîtra dès qu’elle sera prête.' : 'Aucune nouvelle version n’est disponible.';
    } catch {
      error = navigator.onLine ? 'La vérification n’a pas abouti. Réessayez dans quelques instants.' : 'Reconnectez-vous au réseau pour rechercher une nouvelle version. La version déjà prête peut être activée hors connexion.';
    } finally {
      if (timeout !== undefined) clearTimeout(timeout);
      if (checkNeedsFeedback) update({ updateChecking: false, updateError: error, updateMessage: message });
      checkNeedsFeedback = false;
    }
  })();
  checkPromise = operation;
  void operation.finally(() => { if (checkPromise === operation) checkPromise = null; });
  return operation;
}

export function registerPwa(): Promise<ServiceWorkerRegistration | null> {
  initializePwaEvents();
  if (!import.meta.env.PROD || !('serviceWorker' in navigator) || !window.isSecureContext) return Promise.resolve(null);
  if (registrationPromise) return registrationPromise;
  if (!controllerListenerInstalled) {
    controllerListenerInstalled = true;
    currentController = navigator.serviceWorker.controller;
    // Bind once, before register resolves, including registration retries.
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      const next = navigator.serviceWorker.controller;
      const replacing = Boolean(currentController && next && currentController !== next);
      currentController = next;
      update({ shellReady: !!next });
      if (reloadRequested && next) {
        clearUpdateTimeout();
        reloadRequested = false;
        window.location.reload();
      } else if (replacing) {
        update({ updateReady: true, updateRequiresReload: true, updateApplying: false, updateError: '', updateMessage: 'La nouvelle version a été activée dans un autre onglet.' });
      }
    });
  }
  registrationPromise = (async () => {
    try {
      registration = await navigator.serviceWorker.register('/SIGCP/sw.js', { scope: '/SIGCP/', updateViaCache: 'none' });
      const observed = registration;
      const watched = new WeakSet<ServiceWorker>();
      const syncWaiting = () => {
        const waiting = observed.waiting;
        const replacing = Boolean(waiting && (currentController || (observed.active && observed.active !== waiting)));
        if (waiting && waiting.state === 'installed' && replacing) {
          readyWorker = waiting;
          watchWorker(waiting);
          update({ updateReady: true, updateError: '', updateMessage: 'Une nouvelle version est prête.' });
        } else if (!state.updateRequiresReload && readyWorker?.state !== 'activating' && readyWorker?.state !== 'activated') {
          if (readyWorker?.state === 'redundant') readyWorker = null;
          update({ updateReady: false });
        }
        update({ shellReady: !!observed.active || !!navigator.serviceWorker.controller });
      };
      const watchWorker = (worker: ServiceWorker | null) => {
        if (!worker || watched.has(worker)) return;
        watched.add(worker);
        const replacesExisting = !!currentController || !!(observed.active && observed.active !== worker);
        const changed = () => {
          if (worker.state === 'installed') {
            // The registration's waiting reference can follow statechange by a task.
            syncWaiting();
            queueMicrotask(syncWaiting);
            window.setTimeout(syncWaiting, 0);
          } else if (worker.state === 'activated') {
            if (replacesExisting && !reloadRequested) update({ updateReady: true, updateRequiresReload: true, updateApplying: false, updateError: '' });
            syncWaiting();
            worker.removeEventListener('statechange', changed);
          } else if (worker.state === 'redundant') {
            update({ registrationError: true, shellReady: !!observed.active });
            if (reloadRequested) failUpdate('La nouvelle version n’a pas pu être activée. La version actuelle reste disponible. Réessayez après reconnexion.');
            syncWaiting();
            worker.removeEventListener('statechange', changed);
          }
        };
        worker.addEventListener('statechange', changed);
      };
      syncRegistration = syncWaiting;
      watchWorker(observed.installing);
      watchWorker(observed.waiting);
      syncWaiting();
      observed.addEventListener('updatefound', () => watchWorker(observed.installing));
      void navigator.serviceWorker.ready.then(ready => { if (ready.scope.endsWith('/SIGCP/')) update({ shellReady: true }); });
      lastCheck = Date.now();
      const checkWhenVisible = (force = false) => {
        if (document.visibilityState === 'visible' && navigator.onLine && !state.updateApplying && (force || Date.now() - lastCheck >= 15_000)) {
          void runUpdateCheck(false);
        }
      };
      document.addEventListener('visibilitychange', () => checkWhenVisible());
      window.addEventListener('focus', () => checkWhenVisible());
      window.addEventListener('online', () => checkWhenVisible(true));
      window.setInterval(() => checkWhenVisible(), 60_000);
      update({ shellReady: !!observed.active, registrationError: false });
      return observed;
    } catch {
      registration = null;
      registrationPromise = null;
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
