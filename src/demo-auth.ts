import { institutions, type InstitutionId } from './domain.ts';
import { DEMO_ROLES, type DemoRole } from './demo-session.ts';

/** Public presentation fixtures, never sent to an identity service. */
export const MAX_DEMO_EMAIL_LENGTH = 254;
export const MAX_DEMO_PASSWORD_LENGTH = 128;
const aliases: Record<DemoRole, string> = {
  'Agent pilote': 'agent', 'Responsable du courrier': 'courrier', 'Autorité de validation': 'validation',
};
export const DEMO_ACCOUNTS = institutions.flatMap(institution =>
  DEMO_ROLES.map((role, index) => ({
    role, institutionId: institution.id,
    email: `${aliases[role]}@${institution.code.toLowerCase()}.sigcp.test`,
    password: `SIGCP-${institution.code}-0${index + 1}`,
  })),
);

export type DemoCredentialField = 'email' | 'password' | 'profile';
export type DemoCredentialErrors = Partial<Record<DemoCredentialField, string>>;
export type DemoCredentialResult =
  | { ok: true; role: DemoRole; institutionId: InstitutionId }
  | { ok: false; errors: DemoCredentialErrors; message: string };

export function demoAccountForRole(role: unknown, institutionId: unknown) {
  return DEMO_ACCOUNTS.find(account => account.role === role && account.institutionId === institutionId) ?? null;
}

/** The selected example is only a shortcut. Typed credentials determine the workspace. */
export function validateDemoCredentials(input: { email: unknown; password: unknown }): DemoCredentialResult {
  const errors: DemoCredentialErrors = {};
  const rawEmail = typeof input.email === 'string' ? input.email : '';
  const email = rawEmail.length <= MAX_DEMO_EMAIL_LENGTH ? rawEmail.trim().toLowerCase() : '';
  const password = typeof input.password === 'string' ? input.password : '';
  if (rawEmail.length > MAX_DEMO_EMAIL_LENGTH) errors.email = 'L’adresse e-mail saisie est trop longue.';
  else if (!email) errors.email = 'Saisissez l’adresse e-mail de démonstration.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Saisissez une adresse e-mail de démonstration valide.';
  if (!password) errors.password = 'Saisissez le mot de passe de démonstration.';
  else if (password.length > MAX_DEMO_PASSWORD_LENGTH) errors.password = 'Le mot de passe saisi est trop long.';
  if (Object.keys(errors).length) return { ok: false, errors, message: 'Vérifiez les champs signalés pour ouvrir la démonstration.' };
  const account = DEMO_ACCOUNTS.find(item => item.email === email && item.password === password);
  if (!account) return {
    ok: false,
    errors: { password: 'L’adresse e-mail et le mot de passe ne correspondent pas à un compte de démonstration.' },
    message: 'La connexion de démonstration n’a pas abouti.',
  };
  return { ok: true, role: account.role, institutionId: account.institutionId };
}
