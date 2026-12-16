import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_SESSION_KEY, DEMO_SESSION_TTL_MS, parseDemoSession, startDemoSession, readDemoSession, closeDemoSession } from '../src/demo-session.ts';

const now = Date.parse('2026-12-16T12:00:00.000Z');
const valid = { version:3, institutionId:'partenaire-b', role:'Agent pilote', startedAt:new Date(now).toISOString(), expiresAt:new Date(now+DEMO_SESSION_TTL_MS).toISOString() };

test('presentation session has a bounded lifetime and only the expected synthetic role', () => {
  assert.deepEqual(parseDemoSession(JSON.stringify(valid),now),valid);
  assert.deepEqual(parseDemoSession(JSON.stringify(valid),now+DEMO_SESSION_TTL_MS-1),valid);
  assert.equal(parseDemoSession(JSON.stringify(valid),now+DEMO_SESSION_TTL_MS),null);
  for(const institutionId of [undefined,'__proto__','admin',{},null])assert.equal(parseDemoSession(JSON.stringify({...valid,institutionId}),now),null);
  assert.equal(parseDemoSession(JSON.stringify({...valid,version:2,institutionId:undefined}),now),null);
  assert.throws(()=>startDemoSession('Agent pilote','inconnue'));
  assert.throws(()=>startDemoSession('Administrateur','pilote-a'));
  for(const role of ['Admin','President',null,{},''])assert.equal(parseDemoSession(JSON.stringify({...valid,role}),now),null);
});
test('old, malformed, credential-bearing and inconsistent session records are rejected', () => {
  for(const raw of ['{','[]','null','x'.repeat(1025),JSON.stringify({version:1,role:'Agent pilote',startedAt:valid.startedAt}),JSON.stringify({...valid,password:'not-a-real-password'}),JSON.stringify({...valid,expiresAt:new Date(now+20*DEMO_SESSION_TTL_MS).toISOString()}),JSON.stringify({...valid,startedAt:'today'}),JSON.stringify({...valid,startedAt:new Date(now+120_000).toISOString(),expiresAt:new Date(now+120_000+DEMO_SESSION_TTL_MS).toISOString()})])assert.equal(parseDemoSession(raw,now),null,raw);
});
test('login and logout touch only their session key and never persist a credential', () => {
  const records = new Map([['unrelated','keep']]);
  globalThis.sessionStorage = { getItem:key=>records.get(key)??null, setItem:(key,value)=>records.set(key,value), removeItem:key=>records.delete(key) };
  try {
    const session=startDemoSession('Autorité de validation','partenaire-c');
    assert.equal(session.role,'Autorité de validation');assert.equal(session.institutionId,'partenaire-c');
    assert.deepEqual(Object.keys(JSON.parse(records.get(DEMO_SESSION_KEY))).sort(),['expiresAt','institutionId','role','startedAt','version']);
    assert.deepEqual(readDemoSession(),session);
    closeDemoSession();assert.equal(records.has(DEMO_SESSION_KEY),false);assert.equal(records.get('unrelated'),'keep');
    records.set(DEMO_SESSION_KEY,JSON.stringify({...valid,password:'synthetic'}));assert.equal(readDemoSession(),null);assert.equal(records.has(DEMO_SESSION_KEY),false);
  } finally { delete globalThis.sessionStorage; }
});
test('blocked session storage still permits an in-memory demo without clearing other data', () => {
  globalThis.sessionStorage={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')},removeItem(){throw Error('blocked')}};
  try { assert.equal(readDemoSession(),null);assert.equal(startDemoSession('Agent pilote','pilote-a').role,'Agent pilote');assert.doesNotThrow(closeDemoSession); } finally { delete globalThis.sessionStorage; }
});
