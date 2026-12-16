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

function read<T>(store: BrowserStore, id: InstitutionId, register: Register<T>): Snapshot<T> {
  institutionFor(id);
  const own = store.getItem(register.key(id));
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

function write<T>(store: BrowserStore, id: InstitutionId, register: Register<T>, rows: readonly T[]) {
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
  store.setItem(register.key(id), raw);
}

export function readRegistry(id: InstitutionId, store: BrowserStore = localStorage) {
  const { items, error } = read(store, id, mail);
  return { items: items ?? makeSeed(new Date(), id), error };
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
export function resetRegistry(id: InstitutionId, store: BrowserStore = localStorage) {
  const fresh = makeSeed(new Date(), id);
  const previous = store.getItem(mailKey(id));
  saveRegistry(id, fresh, store);
  try {
    saveJournal(id, fresh, seedExchanges(fresh), store);
  } catch (error) {
    if (previous === null) store.removeItem(mailKey(id));
    else store.setItem(mailKey(id), previous);
    throw error;
  }
  return fresh;
}
