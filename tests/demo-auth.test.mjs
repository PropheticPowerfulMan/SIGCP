import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_ACCOUNTS, DEMO_PASSWORD, demoAccountForRole, validateDemoCredentials } from '../src/demo-auth.ts';

test('only the matching public synthetic account opens its selected demonstration role', () => {
  assert.equal(new Set(DEMO_ACCOUNTS.map(account => account.email)).size, 3);
  for (const account of DEMO_ACCOUNTS) {
    assert.ok(account.email.endsWith('.test'));
    assert.equal(demoAccountForRole(account.role), account);
    assert.deepEqual(validateDemoCredentials({ role: account.role, email: account.email, password: DEMO_PASSWORD }), { ok: true, role: account.role });
    for (const other of DEMO_ACCOUNTS.filter(candidate => candidate !== account)) {
      assert.equal(validateDemoCredentials({ role: other.role, email: account.email, password: DEMO_PASSWORD }).ok, false);
    }
  }
});

test('email normalization preserves convenient input without weakening the exact password', () => {
  const account = DEMO_ACCOUNTS[0];
  assert.deepEqual(validateDemoCredentials({ role: account.role, email: `  ${account.email.toUpperCase()}  `, password: DEMO_PASSWORD }), { ok: true, role: account.role });
  for (const password of [` ${DEMO_PASSWORD}`, `${DEMO_PASSWORD} `, DEMO_PASSWORD.toLowerCase()]) {
    assert.equal(validateDemoCredentials({ role: account.role, email: account.email, password }).ok, false);
  }
});

test('empty, malformed and oversized values return bounded field errors', () => {
  const empty = validateDemoCredentials({ role: DEMO_ACCOUNTS[0].role, email: '', password: '' });
  assert.equal(empty.ok, false);
  assert.deepEqual(Object.keys(empty.errors).sort(), ['email', 'password']);
  for (const email of ['missing-domain', 'two@@demo.test', 'with space@demo.test', `${'a'.repeat(250)}@demo.test`, `${' '.repeat(255)}${DEMO_ACCOUNTS[0].email}`]) {
    const result = validateDemoCredentials({ role: DEMO_ACCOUNTS[0].role, email, password: DEMO_PASSWORD });
    assert.equal(result.ok, false);
    assert.ok(result.errors.email);
  }
  const oversized = validateDemoCredentials({ role: DEMO_ACCOUNTS[0].role, email: DEMO_ACCOUNTS[0].email, password: 'x'.repeat(129) });
  assert.equal(oversized.ok, false);
  assert.ok(oversized.errors.password);
  for (const role of [undefined, null, 'Administrateur', '__proto__']) {
    const result = validateDemoCredentials({ role, email: DEMO_ACCOUNTS[0].email, password: DEMO_PASSWORD });
    assert.equal(result.ok, false);
    assert.ok(result.errors.profile);
  }
});

test('unknown email and wrong password have the same generic response and never echo credentials', () => {
  const account = DEMO_ACCOUNTS[0];
  const unknown = validateDemoCredentials({ role: account.role, email: 'real.person@example.com', password: DEMO_PASSWORD });
  const wrong = validateDemoCredentials({ role: account.role, email: account.email, password: 'a-private-password-example' });
  assert.deepEqual(unknown, wrong);
  assert.ok(!JSON.stringify(wrong).includes('a-private-password-example'));
  assert.ok(!JSON.stringify(unknown).includes('real.person@example.com'));
  assert.equal(demoAccountForRole('not-a-demo-profile'), null);
});

test('malformed input types fail without coercing objects or mutating caller input', () => {
  const hostile = { toString() { throw new Error('Input must not be coerced'); } };
  const input = Object.freeze({ role: DEMO_ACCOUNTS[0].role, email: hostile, password: hostile });
  const result = validateDemoCredentials(input);
  assert.equal(result.ok, false);
  assert.ok(result.errors.email && result.errors.password);
  assert.equal(input.email, hostile);
  assert.equal(input.password, hostile);
});
