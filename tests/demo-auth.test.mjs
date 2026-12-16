import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_ACCOUNTS, demoAccountForRole, validateDemoCredentials } from '../src/demo-auth.ts';
import { institutions } from '../src/domain.ts';
import { DEMO_ROLES } from '../src/demo-session.ts';

test('every administration and role has a unique public presentation account', () => {
  assert.equal(new Set(DEMO_ACCOUNTS.map(account => account.email)).size, institutions.length * DEMO_ROLES.length);
  for (const institution of institutions) for (const role of DEMO_ROLES) {
    const account = demoAccountForRole(role, institution.id);
    assert.ok(account.email.endsWith('.sigcp.test'));
    const expected = { ok: true, role, institutionId: institution.id };
    assert.deepEqual(validateDemoCredentials({email: account.email, password: account.password}), expected);
    assert.deepEqual(validateDemoCredentials({email: account.email, password: account.password, institutionId: 'untrusted', role: 'invalid'}), expected);
    for (const other of DEMO_ACCOUNTS.filter(candidate => candidate !== account)) {
      assert.equal(validateDemoCredentials({email: account.email, password: other.password}).ok, false);
    }
  }
  assert.equal(demoAccountForRole('Agent pilote','unknown'),null);
  assert.equal(demoAccountForRole('__proto__','pilote-a'),null);
});

test('typing credentials directly selects the right workspace regardless of casing or the example shown', () => {
  const account = demoAccountForRole('Responsable du courrier','partenaire-b');
  assert.deepEqual(validateDemoCredentials({email: '  COURRIER@ipb.sigcp.test  ', password: account.password}), {ok:true, role:account.role, institutionId:'partenaire-b'});
  for (const password of [` ${account.password}`, `${account.password} `, account.password.toLowerCase()]) {
    assert.equal(validateDemoCredentials({email:account.email,password}).ok,false);
  }
});

test('empty, malformed and oversized values return bounded field errors', () => {
  const empty = validateDemoCredentials({ email: '', password: '' });
  assert.equal(empty.ok, false);
  assert.deepEqual(Object.keys(empty.errors).sort(), ['email', 'password']);
  for (const email of ['missing-domain', 'two@@demo.test', 'with space@demo.test', `${'a'.repeat(250)}@demo.test`, `${' '.repeat(255)}${DEMO_ACCOUNTS[0].email}`]) {
    const result = validateDemoCredentials({ email, password: DEMO_ACCOUNTS[0].password });
    assert.equal(result.ok, false);
    assert.ok(result.errors.email);
  }
  const oversized = validateDemoCredentials({ email: DEMO_ACCOUNTS[0].email, password: 'x'.repeat(129) });
  assert.equal(oversized.ok, false);
  assert.ok(oversized.errors.password);
});

test('unknown email and wrong password have the same generic response and never echo credentials', () => {
  const account = DEMO_ACCOUNTS[0];
  const unknown = validateDemoCredentials({ email: 'real.person@example.com', password: DEMO_ACCOUNTS[0].password });
  const wrong = validateDemoCredentials({ email: account.email, password: 'a-private-password-example' });
  assert.deepEqual(unknown, wrong);
  assert.ok(!JSON.stringify(wrong).includes('a-private-password-example'));
  assert.ok(!JSON.stringify(unknown).includes('real.person@example.com'));
  assert.equal(demoAccountForRole('not-a-demo-profile','pilote-a'), null);
});

test('malformed input types fail without coercing objects or mutating caller input', () => {
  const hostile = { toString() { throw new Error('Input must not be coerced'); } };
  const input = Object.freeze({ email: hostile, password: hostile });
  const result = validateDemoCredentials(input);
  assert.equal(result.ok, false);
  assert.ok(result.errors.email && result.errors.password);
  assert.equal(input.email, hostile);
  assert.equal(input.password, hostile);
});
