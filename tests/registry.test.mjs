import test from 'node:test';
import assert from 'node:assert/strict';
import { createMail, exportCsv, institutions, makeSeed, parseStoredMail } from '../src/domain.ts';
import { seedExchanges } from '../src/exchange.ts';
import { changeRegistry, exchangeKey, mailKey, prepareRegistryReset, readJournal, readRegistry, readRegistryView, resetRegistry, saveJournal, saveRegistry } from '../src/registry.ts';

const [a, b, c] = institutions.map(institution => institution.id);
function memory() {
  const values = new Map();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
  };
}
const date = new Date('2026-12-16T12:00:00Z');

test('a stale tab cannot replace another tab’s first save and can retry from refreshed rows', () => {
  const store = memory();
  const first = readRegistryView(a, store), stale = readRegistryView(a, store);
  const incoming = makeSeed(date, a).slice(0, 2);
  assert.equal(changeRegistry(first, { kind: 'save', items: incoming }, store).ok, true);
  const refused = changeRegistry(stale, { kind: 'save', items: [] }, store);
  assert.equal(refused.ok, false);
  assert.deepEqual(refused.view.items, incoming);
  assert.deepEqual(readRegistry(a, store).items, incoming);
  const retry = [...refused.view.items, makeSeed(date, a)[2]];
  assert.equal(changeRegistry(refused.view, { kind: 'save', items: retry }, store).ok, true);
  assert.deepEqual(readRegistry(a, store).items, retry);
});

test('a confirmed reset is bound to the original mail and exchange snapshots', () => {
  const store = memory();
  const left = makeSeed(date, a);
  saveRegistry(a, left, store);
  const first = prepareRegistryReset(readRegistryView(a, store), store);
  const edited = left.map((row, i) => i ? row : { ...row, subject: 'Même nombre de lignes mais nouvel objet' });
  saveRegistry(a, edited, store);
  assert.equal(changeRegistry(first.view, first.change, store).ok, false);
  assert.deepEqual(readRegistry(a, store).items, edited);
  const second = prepareRegistryReset(readRegistryView(a, store), store);
  const events = seedExchanges(edited);
  saveJournal(a, edited, events, store);
  assert.equal(changeRegistry(second.view, second.change, store).ok, false);
  assert.deepEqual(readJournal(a, edited, store).items, events);
  const third = prepareRegistryReset(readRegistryView(a, store), store);
  assert.equal(changeRegistry(third.view, third.change, store).ok, true);
  assert.notEqual(readRegistry(a, store).items[0].subject, edited[0].subject);
});

test('edits or legacy migration for another administration do not cause spurious conflicts', () => {
  const store = memory();
  const left = makeSeed(date, a), right = makeSeed(date, b);
  store.setItem(mailKey(a), JSON.stringify([...left, ...right]));
  const partner = readRegistryView(b, store);
  const third = readRegistryView(c, store);
  saveRegistry(a, left.slice(1), store);
  const changed = changeRegistry(partner, { kind: 'save', items: right.slice(1) }, store);
  assert.equal(changed.ok, true);
  assert.equal(changeRegistry(third, { kind: 'save', items: [] }, store).ok, true);
  assert.deepEqual(readRegistry(a, store).items, left.slice(1));
  assert.deepEqual(readRegistry(b, store).items, right.slice(1));
});

test('removal, malformed writes and repairs invalidate earlier snapshots', () => {
  const store = memory();
  const left = makeSeed(date, a);
  saveRegistry(a, left, store);
  const original = readRegistryView(a, store);
  store.removeItem(mailKey(a));
  assert.equal(changeRegistry(original, { kind: 'save', items: [] }, store).ok, false);
  assert.equal(store.getItem(mailKey(a)), null);
  const empty = readRegistryView(a, store);
  store.setItem(mailKey(a), '{unreadable');
  const refused = changeRegistry(empty, { kind: 'save', items: [] }, store);
  assert.equal(refused.ok, false);
  assert.ok(refused.view.error);
  const pending = prepareRegistryReset(refused.view, store);
  saveRegistry(a, left.slice(0, 4), store);
  assert.equal(changeRegistry(pending.view, pending.change, store).ok, false);
  assert.deepEqual(readRegistry(a, store).items, left.slice(0, 4));
});

test('each administration has its own realistic mail, local numbering and independent exchanges', () => {
  const ids = new Set(), references = new Set(), subjects = new Set();
  for (const institution of institutions) {
    const items = makeSeed(date, institution.id);
    assert.equal(parseStoredMail(JSON.stringify(items)).error, null);
    assert.ok(items.length > 0 && items.every(row => row.institutionId === institution.id));
    for (const row of items) {
      assert.ok(!ids.has(row.id) && !references.has(row.ref) && !subjects.has(row.subject));
      assert.equal(row.kind === 'entrant' ? row.recipient : row.sender, institution.name);
      ids.add(row.id); references.add(row.ref); subjects.add(row.subject);
    }
    const result = createMail({ ...items[0], subject: 'Nouvelle entrée du jour' }, items, date);
    assert.equal(result.ok, true);
    assert.equal(result.value.institutionId, institution.id);
    assert.ok(!references.has(result.value.ref));
    references.add(result.value.ref);
    const exchanges = seedExchanges(items);
    assert.equal(exchanges.length > 0, institution.connected);
    assert.ok(exchanges.every(row => row.sourceId === institution.id && row.destinationId !== institution.id));
  }
});

test('local registries, exported letters, exchanges and reset stay in the active administration', () => {
  const store = memory();
  const left = makeSeed(date, a), right = makeSeed(date, b);
  right[0].subject = 'Dossier privé de la démonstration B';
  saveRegistry(a, left, store);
  saveRegistry(b, right, store);
  saveJournal(b, right, seedExchanges(right), store);
  assert.ok(!exportCsv(readRegistry(a, store).items).includes(right[0].subject));
  assert.ok(exportCsv(readRegistry(b, store).items).includes(right[0].subject));
  assert.equal(readJournal(a, left, store).items, null);
  assert.throws(() => saveRegistry(a, [...left, right[0]], store));
  assert.throws(() => saveJournal(a, left, seedExchanges(right), store));
  const before = [store.getItem(mailKey(b)), store.getItem(exchangeKey(b))];
  resetRegistry(a, store);
  assert.deepEqual([store.getItem(mailKey(b)), store.getItem(exchangeKey(b))], before);
  assert.equal(store.getItem(mailKey(c)), null);
  assert.throws(() => readRegistry('unknown', store));
});

test('mixed legacy rows and exchanges survive a first save in A and do not overwrite edits in B', () => {
  const store = memory();
  const left = makeSeed(date, a), right = makeSeed(date, b);
  store.setItem('imperium-demo-v2', JSON.stringify([...left, ...right]));
  store.setItem('imperium-exchanges-v2', JSON.stringify(seedExchanges(right)));
  assert.deepEqual(readRegistry(a, store).items, left);
  assert.deepEqual(readRegistry(b, store).items, right);
  const updates = right.map((row, i) => i ? row : { ...row, subject: 'Bureau partenaire mis à jour' });
  saveRegistry(b, updates, store);
  resetRegistry(a, store);
  assert.deepEqual(readRegistry(b, store).items, updates);
  assert.deepEqual(readJournal(b, updates, store).items, seedExchanges(right));
  assert.ok(!store.getItem(mailKey(a)).includes('Bureau partenaire mis à jour'));
});

test('foreign or inconsistent scoped records do not enter lists or the exchange journal', () => {
  const store = memory();
  const left = makeSeed(date, a), right = makeSeed(date, b);
  store.setItem(mailKey(b), JSON.stringify(left));
  const refused = readRegistry(b, store);
  assert.ok(refused.error && refused.items.every(mail => mail.institutionId === b));
  const exchanges = seedExchanges(right);
  exchanges[0].subject = left[0].subject;
  store.setItem(exchangeKey(b), JSON.stringify(exchanges));
  const journal = readJournal(b, right, store);
  assert.ok(journal.error);
  assert.equal(journal.items, null);
  assert.throws(() => saveJournal(b, right, exchanges, store));
});

test('failed migration or reset preserves the previous mail snapshot', () => {
  const store = memory();
  const before = JSON.stringify([...makeSeed(date, a), ...makeSeed(date, b)]);
  store.setItem(mailKey(a), before);
  const failKey = key => ({ ...store, setItem(name, value) {
    if (name === key) throw new Error('quota exceeded');
    store.setItem(name, value);
  } });
  assert.throws(() => saveRegistry(a, [], failKey(mailKey(b))), /quota exceeded/);
  assert.equal(store.getItem(mailKey(a)), before);
  assert.throws(() => resetRegistry(a, failKey(exchangeKey(a))), /quota exceeded/);
  assert.equal(store.getItem(mailKey(a)), before);
  assert.deepEqual(readRegistry(b, store).items, makeSeed(date, b));
});
