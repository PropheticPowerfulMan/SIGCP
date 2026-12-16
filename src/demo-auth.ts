import type { DemoRole } from './demo-session.ts';

/** Public, synthetic credentials for the UI pilot. They grant no server authority. */
export const DEMO_PASSWORD = 'DEMO-SIGCP-2026';
export const MAX_DEMO_EMAIL_LENGTH = 254;
export const MAX_DEMO_PASSWORD_LENGTH = 128;
export const DEMO_ACCOUNTS = [
  { role: 'Agent pilote', email: 'agent@demo.imperium.test' },
  { role: 'Responsable du courrier', email: 'courrier@demo.imperium.test' },
  { role: 'Autorité de validation', email: 'validation@demo.imperium.test' },
] as const satisfies readonly { role: DemoRole; email: string }[];

export type DemoCredentialField = 'profile' | 'email' | 'password';
export type DemoCredentialErrors = Partial<Record<DemoCredentialField, string>>;
export type DemoCredentialResult =
  | { ok: true; role: DemoRole }
  | { ok: false; errors: DemoCredentialErrors; message: string };

export function demoAccountForRole(role: unknown) {
  return DEMO_ACCOUNTS.find(account => account.role === role) ?? null;
}

/** Pure validation: no request, credential persistence, logging or session creation. */
export function validateDemoCredentials(input: { role: unknown; email: unknown; password: unknown }): DemoCredentialResult {
  const errors: DemoCredentialErrors = {};
  const account = demoAccountForRole(input.role);
  const rawEmail = typeof input.email === 'string' ? input.email : '';
  const email = rawEmail.length <= MAX_DEMO_EMAIL_LENGTH ? rawEmail.trim().toLowerCase() : '';
  const password = typeof input.password === 'string' ? input.password : '';
  if (!account) errors.profile = 'Choisissez un profil de démonstration dans la liste.';
  if (rawEmail.length > MAX_DEMO_EMAIL_LENGTH) errors.email = 'L’adresse e-mail saisie est trop longue.';
  else if (!email) errors.email = 'Saisissez l’adresse e-mail de démonstration.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Saisissez une adresse e-mail de démonstration valide.';
  }
  if (!password) errors.password = 'Saisissez le mot de passe de démonstration.';
  else if (password.length > MAX_DEMO_PASSWORD_LENGTH) errors.password = 'Le mot de passe saisi est trop long.';
  if (Object.keys(errors).length) return { ok: false, errors, message: 'Vérifiez les champs signalés pour ouvrir la démonstration.' };
  if (!account || email !== account.email || password !== DEMO_PASSWORD) {
    return {
      ok: false,
      errors: { password: 'Les identifiants de démonstration ne correspondent pas au profil sélectionné.' },
      message: 'La connexion de démonstration n’a pas abouti.',
    };
  }
  return { ok: true, role: account.role };
}
