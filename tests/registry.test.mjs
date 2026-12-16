import test from 'node:test';
import assert from 'node:assert/strict';
import { createMail, exportCsv, institutions, makeSeed, parseStoredMail } from '../src/domain.ts';
import { seedExchanges } from '../src/exchange.ts';
import { exchangeKey, mailKey, readJournal, readRegistry, resetRegistry, saveJournal, saveRegistry } from '../src/registry.ts';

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
