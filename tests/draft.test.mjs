import test from 'node:test';
import assert from 'node:assert/strict';
import { assignees, channels, services } from '../src/domain.ts';
import { clearInstitutionDrafts, deleteDraft, readDraft, saveDraft } from '../src/draft.ts';

function session(t) {
  const entries = new Map();
  const store = {
    get length() { return entries.size; },
    key: index => Array.from(entries.keys())[index] ?? null,
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
    removeItem: key => entries.delete(key),
  };
  const original = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  Object.defineProperty(globalThis, 'sessionStorage', { value: store, configurable: true });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'sessionStorage', original);
    else delete globalThis.sessionStorage;
  });
  return { entries, store };
}

const agent = { institutionId: 'pilote-a', actor: 'Agent pilote A' };
const manager = { ...agent, actor: 'Responsable du courrier' };
const partner = { institutionId: 'partenaire-b', actor: 'Responsable du courrier' };
const reply = { ...manager, replyToId: 'demo-5' };

function content(scope, subject = 'Texte inachevé') {
  return {
    values: {
      subject, sender: '', recipient: 'Exemple B', notes: 'Première ligne\nDeuxième ligne',
      institutionId: scope.institutionId, service: services[0], assignee: assignees[0],
      kind: scope.replyToId ? 'sortant' : 'entrant', priority: 'Normale', channel: channels[0],
      date: '', dueDate: '2026-12-18', ...(scope.replyToId && { replyToId: scope.replyToId }),
    },
    deadlineEdited: true, senderEdited: false, recipientEdited: true, destinationChoice: 'partenaire-c',
  };
}

test('une saisie partielle garde sa date vide, sa mise en page et les choix manuels après réouverture', t => {
  const { entries } = session(t);
  const initial = content(agent, 'Fi');
  assert.equal(readDraft(agent).status, 'empty');
  assert.equal(saveDraft(agent, initial).status, 'saved');
  const first = readDraft(agent);
  assert.deepEqual(first.draft.values, initial.values);
  assert.equal(first.draft.deadlineEdited, true);
  assert.equal(first.draft.destinationChoice, 'partenaire-c');
  assert.equal(first.draft.recipientEdited, true);
  assert.equal(new Date(first.draft.savedAt).toISOString(), first.draft.savedAt);
  assert.equal(entries.size, 1);
  assert.equal(saveDraft(agent, { ...initial, password: 'NE-PAS-CONSERVER' }).status, 'invalid');
  assert.equal(saveDraft(agent, { ...initial, values: { ...initial.values, email: 'fake@example.test' } }).status, 'invalid');
  assert.deepEqual(readDraft(agent), first);
  assert.doesNotMatch([...entries.values()][0], /password|NE-PAS-CONSERVER|fake@example/);
});

test('profil, propriétaire et courrier d’origine séparent les brouillons, leur suppression et la réinitialisation', t => {
  const { entries } = session(t);
  const another = { ...reply, replyToId: 'demo-6' };
  const scopes = [agent, manager, reply, another, partner];
  entries.set('imperium-demo-session', 'inchangé');
  entries.set('préférence', 'inchangée');
  scopes.forEach((scope, index) => {
    assert.equal(readDraft(scope).status, 'empty');
    assert.equal(saveDraft(scope, content(scope, 'Dossier ' + index)).status, 'saved');
  });
  scopes.forEach((scope, index) => assert.equal(readDraft(scope).draft.values.subject, 'Dossier ' + index));
  assert.equal(deleteDraft(reply), true);
  assert.equal(readDraft(reply).status, 'empty');
  assert.equal(readDraft(another).draft.values.subject, 'Dossier 3');
  assert.equal(clearInstitutionDrafts('pilote-a'), true);
  for (const scope of scopes.slice(0, 4)) assert.equal(readDraft(scope).status, 'empty');
  assert.equal(readDraft(partner).draft.values.subject, 'Dossier 4');
  assert.equal(entries.get('imperium-demo-session'), 'inchangé');
  assert.equal(entries.get('préférence'), 'inchangée');
  assert.equal(entries.size, 3);
});

test('les champs étrangers, dates, tailles, références et profils incohérents sont refusés sans réécriture', t => {
  const { entries } = session(t);
  saveDraft(reply, content(reply));
  const [[key, raw]] = entries;
  const baseline = JSON.parse(raw);
  for (const corrupt of [
    '{', 'null', '[]', 'x'.repeat(30000),
    ...[{ version: 0 }, { savedAt: 'demain' }, { savedAt: '2099-12-31T12:00:00.000Z' }, { profile: 'Agent pilote' },
      { destinationChoice: 'hors-périmètre' }, { deadlineEdited: 'true' }, { login: 'interdit' }]
      .map(patch => JSON.stringify({ ...baseline, ...patch })),
    ...[{ institutionId: partner.institutionId }, { replyToId: undefined }, { replyToId: 'demo-7' }, { kind: 'entrant' },
      { date: '2026-02-29' }, { notes: 'x'.repeat(1501) }, { subject: ['x'] }, { subject: 'x\0' }, { notes: false },
      { channel: 'inconnu' }, { priority: 'Urgent' }, { service: 'autre' }, { assignee: '' }, { confirmed: true }]
      .map(patch => JSON.stringify({ ...baseline, values: { ...baseline.values, ...patch } })),
  ]) {
    entries.set(key, corrupt);
    assert.equal(readDraft(reply).status, 'invalid');
    assert.equal(entries.get(key), corrupt);
  }
  assert.equal(deleteDraft(reply), true);
});

test('un stockage saturé, bloqué ou silencieusement inexact est signalé, avec reprise en mémoire', t => {
  const { store } = session(t);
  const write = store.setItem;
  saveDraft(agent, content(agent, 'Ancienne version'));
  store.setItem = () => { throw Error('quota'); };
  assert.equal(saveDraft(agent, content(agent, 'Dernière saisie')).status, 'memory');
  assert.equal(readDraft(agent).draft.values.subject, 'Dernière saisie');
  store.setItem = () => {};
  assert.equal(saveDraft(manager, content(manager)).status, 'memory');
  store.setItem = write;
  assert.equal(saveDraft(agent, content(agent, 'Nouvelle version')).status, 'saved');
  assert.equal(readDraft(agent).draft.values.subject, 'Nouvelle version');
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, get() { throw Error('denied'); } });
  assert.equal(readDraft(partner).status, 'unavailable');
  assert.equal(clearInstitutionDrafts('pilote-a'), false);
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: store });
  assert.equal(clearInstitutionDrafts('pilote-a'), true);
  assert.equal(readDraft(agent).status, 'empty');
  assert.equal(readDraft(manager).status, 'empty');
});
