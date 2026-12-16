import { institutionFor, institutions, makeSeed, parseStoredMail, type InstitutionId, type Mail } from './domain.ts';
import { parseExchanges, seedExchanges, type DemoExchange } from './exchange.ts';

type BrowserStore = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
type Snapshot<T> = { items: T[] | null; error: string | null };
type Register<T> = {
  key: (id: InstitutionId) => string;
  parse: (raw: string | null) => Snapshot<T>;
  owner: (row: T) => string;
};
const primary = institutions[0].id;

// Keep the pilot's original keys. Versions through 0.10 allowed several owners
// in one array. Secondary registries consult that array only until their first save.
export const mailKey = (id: InstitutionId) => id === primary ? 'imperium-demo-v2' : 'sigcp:mail:' + id;
export const exchangeKey = (id: InstitutionId) => id === primary ? 'imperium-exchanges-v2' : 'sigcp:exchanges:' + id;
const mail: Register<Mail> = { key: mailKey, parse: parseStoredMail, owner: row => row.institutionId };
const journal: Register<DemoExchange> = { key: exchangeKey, parse: parseExchanges, owner: row => row.sourceId };

function read<T>(store: BrowserStore, id: InstitutionId, register: Register<T>, own = store.getItem(register.key(id))): Snapshot<T> {
  institutionFor(id);
  if (id !== primary && own !== null) {
    const scoped = register.parse(own);
    if (scoped.items?.some(row => register.owner(row) !== id)) {
      return { items: null, error: 'Ces données locales ne correspondent pas à l’administration connectée.' };
    }
    return scoped;
  }
  const legacy = register.parse(id === primary ? own : store.getItem(register.key(primary)));
  if (id === primary && legacy.error) return legacy;
  const rows = legacy.items?.filter(row => register.owner(row) === id) ?? null;
  // The old pilot always had a register for A. A missing partner's register
  // gets its own examples, including when the primary key is damaged.
  return { items: rows?.length || id === primary ? rows : null, error: null };
}

function write<T>(store: BrowserStore, id: InstitutionId, register: Register<T>, rows: readonly T[], verify?: () => void) {
  institutionFor(id);
  const raw = JSON.stringify(rows);
  if (rows.some(row => register.owner(row) !== id) || register.parse(raw).error) {
    throw new Error('Enregistrement refusé pour cette administration.');
  }
  if (id === primary) {
    // Copy a partner's legacy rows before rewriting the shared key. A failed
    // copy leaves the original intact. Never undo a partner's later edits/reset.
    const legacy = register.parse(store.getItem(register.key(primary))).items;
    if (legacy) for (const partner of institutions) {
      if (partner.id === primary || store.getItem(register.key(partner.id)) !== null) continue;
      const previous = legacy.filter(row => register.owner(row) === partner.id);
      if (previous.length) store.setItem(register.key(partner.id), JSON.stringify(previous));
    }
  }
  verify?.();
  store.setItem(register.key(id), raw);
}

// A revision represents the actual stored contents, not the rendered examples.
// Legacy fallback rows are scoped so changes to A alone never invalidate B or C.
function inspect<T>(store: BrowserStore, id: InstitutionId, register: Register<T>) {
  const raw = store.getItem(register.key(id));
  const { items, error } = read(store, id, register, raw);
  const revision = error ? 'invalid:' + raw : items === null ? null : JSON.stringify(items);
  return { items, error, revision };
}
export type RegistryView = { id: InstitutionId; items: Mail[]; error: string | null; revision: string | null };
export function readRegistryView(id: InstitutionId, store: BrowserStore = localStorage): RegistryView {
  const { items, error, revision } = inspect(store, id, mail);
  return { id, items: items ?? makeSeed(new Date(), id), error, revision };
}
export function readRegistry(id: InstitutionId, store: BrowserStore = localStorage) {
  const { items, error } = readRegistryView(id, store);
  return { items, error };
}
export function saveRegistry(id: InstitutionId, items: readonly Mail[], store: BrowserStore = localStorage) {
  write(store, id, mail, items);
}
export function readJournal(id: InstitutionId, items: readonly Mail[], store: BrowserStore = localStorage): Snapshot<DemoExchange> {
  const result = read(store, id, journal);
  if (result.items && !belongsToRegistry(id, items, result.items)) {
    return { items: null, error: 'Le journal local ne correspond pas au registre de cette administration. Réinitialisez les scénarios fictifs.' };
  }
  return result;
}
function belongsToRegistry(id: InstitutionId, items: readonly Mail[], entries: readonly DemoExchange[]) {
  const byId = new Map(items.map(item => [item.id, item]));
  return entries.every(entry => {
    const source = byId.get(entry.mailId);
    return entry.sourceId === id && source?.institutionId === id && source.kind === 'sortant' &&
      source.ref === entry.mailRef && source.subject === entry.subject;
  });
}
export function saveJournal(id: InstitutionId, items: readonly Mail[], entries: readonly DemoExchange[], store: BrowserStore = localStorage) {
  if (!belongsToRegistry(id, items, entries)) throw new Error('Le journal ne correspond pas aux dossiers de cette administration.');
  write(store, id, journal, entries);
}
export function resetRegistry(id: InstitutionId, store: BrowserStore = localStorage, verify?: () => void) {
  const fresh = makeSeed(new Date(), id);
  const previous = store.getItem(mailKey(id));
  write(store, id, mail, fresh, verify);
  try {
    saveJournal(id, fresh, seedExchanges(fresh), store);
  } catch (error) {
    // A rollback must not replace an intervening change from a different tab.
    if (store.getItem(mailKey(id)) === JSON.stringify(fresh)) {
      if (previous === null) store.removeItem(mailKey(id));
      else store.setItem(mailKey(id), previous);
    }
    throw error;
  }
  return fresh;
}

type Change = { kind: 'save'; items: Mail[] } | { kind: 'reset'; journalRevision: string | null };
export function prepareRegistryReset(view: RegistryView, store: BrowserStore = localStorage) {
  return { view, change: { kind: 'reset' as const, journalRevision: inspect(store, view.id, journal).revision } };
}
class RegistryConflict extends Error {}

/** Optimistic browser check. Local storage has no cross-process transactions. */
export function changeRegistry(view: RegistryView, change: Change, store: BrowserStore = localStorage) {
  const id = view.id;
  function verify() {
    if (inspect(store, id, mail).revision !== view.revision ||
      (change.kind === 'reset' && inspect(store, id, journal).revision !== change.journalRevision)) {
      throw new RegistryConflict();
    }
  }
  try {
    // Reject stale requests before migration as well as immediately before writing.
    verify();
    let items: Mail[];
    if (change.kind === 'reset') items = resetRegistry(id, store, verify);
    else {
      if (view.error) throw new Error('Le registre local est en lecture seule.');
      items = change.items;
      write(store, id, mail, items, verify);
    }
    return { ok: true as const, view: { id, items, error: null, revision: JSON.stringify(items) } };
  } catch (error) {
    if (!(error instanceof RegistryConflict)) throw error;
    return { ok: false as const, view: readRegistryView(id, store) };
  }
}
