import test from 'node:test';
import assert from 'node:assert/strict';
import { createMail, institutions, makeSeed, services, shiftDate, today, transitionMail } from '../src/domain.ts';
import { advanceExchange, parseExchanges, prepareExchange, routeExchange, seedExchanges } from '../src/exchange.ts';
import { acceptDelivery, pendingDeliveries, receiptForExchange } from '../src/inbox.ts';
import { exchangeKey, mailKey, readRegistry, resetRegistry, saveJournal, saveRegistry } from '../src/registry.ts';

const [a, b, c] = institutions.map(item => item.id);
function memory() {
  const data = new Map();
  return {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key),
    snapshot: () => [...data.entries()],
  };
}
function ok(result) {
  assert.equal(result.ok, true, result.error);
  return result.value;
}
function scenario(from = a, to = b) {
  const store = memory();
  const dest = makeSeed(new Date(), to);
  const date = today();
  const confidential = 'Informations internes fictives';
  let mail = ok(createMail({
    institutionId: from, kind: 'sortant', subject: 'Demande de réunion de coordination',
    sender: confidential, notes: confidential, service: services[2], assignee: 'Agent pilote D',
    priority: 'Urgente', date, dueDate: shiftDate(date, 3),
  }, []));
  for (const status of ['Affecté', 'En traitement', 'En validation', 'Validé']) {
    mail = ok(transitionMail(mail, status, confidential));
  }
  mail.documents.push({ id: 'note', name: confidential, type: 'Note', pages: 2, description: confidential });
  saveRegistry(from, [mail], store);
  saveRegistry(to, dest, store);
  const prepared = ok(prepareExchange(mail, to, []));
  const transmission = ok(routeExchange(prepared));
  saveJournal(from, [mail], [transmission], store);
  return { store, mail, dest, prepared, transmission, confidential };
}

for (const [from, to] of [[a, b], [b, a]]) {
  test(`explicit delivery from ${from} to ${to} shares an envelope and returns only a persisted receipt`, () => {
    const { store, mail, dest, transmission, confidential } = scenario(from, to);
    const before = store.snapshot();
    const pending = pendingDeliveries(to, dest, store);
    assert.deepEqual(pending, [{
      id: transmission.id, sourceId: from, destinationId: to, subject: mail.subject,
      mailRef: mail.ref, sentAt: transmission.updatedAt,
    }]);
    assert.equal(receiptForExchange(transmission, store), null);
    assert.deepEqual(pendingDeliveries(from, [mail], store), []);
    assert.deepEqual(pendingDeliveries(c, [], store), []);
    const incoming = ok(acceptDelivery(to, dest, pending[0], 'Responsable du courrier', store));
    assert.equal(incoming.kind, 'entrant');
    assert.equal(incoming.status, 'Enregistré');
    assert.equal(incoming.institutionId, to);
    assert.equal(incoming.sender, institutions.find(item => item.id === from).name);
    assert.equal(incoming.subject, mail.subject);
    assert.notEqual(incoming.ref, mail.ref);
    assert.ok(!dest.some(item => item.ref === incoming.ref));
    assert.equal(incoming.history.length, 1);
    assert.ok(incoming.history[0].label.includes(mail.ref));
    assert.equal(incoming.history[0].actor, 'Responsable du courrier');
    assert.deepEqual(incoming.documents, []);
    assert.equal(incoming.notes, '');
    assert.notEqual(incoming.assignee, mail.assignee);
    assert.ok(!JSON.stringify(incoming).includes(confidential));
    assert.deepEqual(store.snapshot(), before, 'Reading and accepting must not write either registry');
    assert.equal(receiptForExchange(transmission, store), null, 'No receipt until the destination commits');
    const next = [incoming, ...dest];
    assert.deepEqual(pendingDeliveries(to, next, store), []);
    assert.equal(acceptDelivery(to, next, pending[0], 'Agent', store).ok, false);
    saveRegistry(to, next, store);
    assert.equal(acceptDelivery(to, dest, pending[0], 'Agent', store).ok, false, 'Stale tab must not accept twice');
    assert.deepEqual(pendingDeliveries(to, readRegistry(to, store).items, store), []);
    const receipt = { ref: incoming.ref, date: incoming.history[0].date };
    assert.deepEqual(receiptForExchange(transmission, store), receipt);
    const assigned = ok(transitionMail(incoming, 'Affecté', 'Agent de réception'));
    saveRegistry(to, [assigned, ...dest], store);
    assert.deepEqual(receiptForExchange(ok(advanceExchange(transmission)), store), receipt);
    for (const key of [mailKey(from), exchangeKey(from)]) {
      assert.equal(store.getItem(key), new Map(before).get(key));
    }
  });
}

test('ordinary local simulations and built-in scenarios never become routed by accident', () => {
  const { store, mail, dest, prepared, transmission } = scenario();
  assert.equal(prepared.status, 'Préparé');
  assert.equal(prepared.routed, undefined);
  assert.equal(transmission.status, 'Transmis');
  assert.equal(transmission.routed, true);
  assert.equal(routeExchange(transmission).ok, false);
  const simulated = ok(advanceExchange(prepared));
  saveJournal(a, [mail], [simulated], store);
  assert.deepEqual(pendingDeliveries(b, dest, store), []);
  const seeds = seedExchanges(makeSeed());
  for (const seed of seeds) assert.equal(routeExchange(seed).ok, false);
  const retry = { ...prepared, status: 'Échec', history: [...prepared.history,
    { status: 'Échec', label: 'Échec simulé', date: prepared.updatedAt }] };
  assert.equal(ok(routeExchange(retry)).status, 'Transmis');
  assert.equal(routeExchange({ ...retry, id: 'exchange-incorrect' }).ok, false);
  for (const invalid of [{ ...prepared, routed: true }, { ...transmission, routed: false },
    { ...transmission, routed: 'true' }, { ...transmission, id: 'exchange-seed-4' },
    { ...transmission, internal: true }]) {
    assert.ok(parseExchanges(JSON.stringify([invalid])).error);
  }
});

test('retrieval and acceptance reject tampering, wrong recipients and revoked deliveries', () => {
  const { store, dest, mail, transmission } = scenario();
  const [delivery] = pendingDeliveries(b, dest, store);
  for (const changed of [{ subject: 'Objet substitué' }, { sourceId: c }, { destinationId: a },
    { id: 'autre' }, { mailRef: 'DEMO/2026/09999' }, { sentAt: '2020-01-01T00:00:00.000Z' }]) {
    assert.equal(acceptDelivery(b, dest, { ...delivery, ...changed }, 'Agent', store).ok, false);
  }
  assert.equal(acceptDelivery(a, [mail], delivery, 'Agent', store).ok, false);
  assert.equal(acceptDelivery(b, [...dest, mail], delivery, 'Agent', store).ok, false);
  saveJournal(a, [mail], [ok(advanceExchange(transmission))], store);
  assert.deepEqual(pendingDeliveries(b, dest, store), []);
  assert.equal(acceptDelivery(b, dest, delivery, 'Agent', store).ok, false);
  resetRegistry(a, store);
  assert.deepEqual(pendingDeliveries(b, dest, store), []);
});

test('corrupt or unavailable storage does not produce incoming mail or a receipt', () => {
  const { store, dest, mail, transmission } = scenario();
  const [delivery] = pendingDeliveries(b, dest, store);
  const incoming = ok(acceptDelivery(b, dest, delivery, 'Agent', store));
  saveRegistry(b, [{ ...incoming, subject: 'Autre dossier du destinataire' }], store);
  assert.equal(receiptForExchange(transmission, store), null);
  store.setItem(mailKey(b), '{corrupt');
  assert.equal(receiptForExchange(transmission, store), null);
  assert.equal(acceptDelivery(b, dest, delivery, 'Agent', store).ok, false);
  saveRegistry(b, dest, store);
  store.setItem(mailKey(a), JSON.stringify([{ ...mail, subject: 'Objet désormais différent' }]));
  assert.deepEqual(pendingDeliveries(b, dest, store), []);
  for (const key of [mailKey(a), exchangeKey(a)]) {
    const broken = { ...store, getItem: name => name === key ? '{invalid' : store.getItem(name) };
    assert.deepEqual(pendingDeliveries(b, dest, broken), []);
    assert.equal(acceptDelivery(b, dest, delivery, 'Agent', broken).ok, false);
  }
  const blocked = { getItem() { throw new Error('Storage denied'); } };
  assert.deepEqual(pendingDeliveries(b, dest, blocked), []);
  assert.equal(receiptForExchange(transmission, blocked), null);
  assert.equal(acceptDelivery(b, dest, delivery, 'Agent', blocked).ok, false);
});
