import { institutions, type InstitutionId } from './domain.ts';

/** Presentation session only. It grants no server authority and stores no credentials. */
export const DEMO_SESSION_KEY = 'imperium-demo-session';
export const DEMO_SESSION_TTL_MS = 8 * 60 * 60 * 1000;
export const DEMO_ROLES = ['Agent pilote', 'Responsable du courrier', 'Autorité de validation'] as const;
export type DemoRole = typeof DEMO_ROLES[number];
export interface DemoSession { version: 3; institutionId: InstitutionId; role: DemoRole; startedAt: string; expiresAt: string; }

export function parseDemoSession(raw: string | null, now = Date.now()): DemoSession | null {
  if (!raw || raw.length > 1024 || !Number.isFinite(now)) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
    const candidate = value as Record<string, unknown>;
    if (Object.keys(candidate).sort().join(',') !== 'expiresAt,institutionId,role,startedAt,version' || candidate.version !== 3 || !DEMO_ROLES.includes(candidate.role as DemoRole)) return null;
    const owner = institutions.find(item => item.id === candidate.institutionId);
    if (!owner) return null;
    if (typeof candidate.startedAt !== 'string' || typeof candidate.expiresAt !== 'string') return null;
    const start = Date.parse(candidate.startedAt), end = Date.parse(candidate.expiresAt);
    if (!Number.isFinite(start) || !Number.isFinite(end) || new Date(start).toISOString() !== candidate.startedAt || new Date(end).toISOString() !== candidate.expiresAt) return null;
    if (start > now + 60_000 || end !== start + DEMO_SESSION_TTL_MS || now >= end) return null;
    return { version: 3, institutionId: owner.id, role: candidate.role as DemoRole, startedAt: candidate.startedAt, expiresAt: candidate.expiresAt };
  } catch { return null; }
}

export function readDemoSession(): DemoSession | null {
  try {
    const raw = sessionStorage.getItem(DEMO_SESSION_KEY);
    const session = parseDemoSession(raw);
    if (raw && !session) sessionStorage.removeItem(DEMO_SESSION_KEY);
    return session;
  } catch { return null; }
}

export function startDemoSession(role: string, institutionId: InstitutionId): DemoSession {
  if (!DEMO_ROLES.includes(role as DemoRole) || !institutions.some(item => item.id === institutionId)) {
    throw new Error('Compte de démonstration inconnu.');
  }
  const now = Date.now();
  const session: DemoSession = {
    version: 3, institutionId, role: role as DemoRole,
    startedAt: new Date(now).toISOString(), expiresAt: new Date(now + DEMO_SESSION_TTL_MS).toISOString(),
  };
  try { sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session)); } catch { /* The current tab can keep a memory-only presentation session. */ }
  return session;
}

export function closeDemoSession() {
  try { sessionStorage.removeItem(DEMO_SESSION_KEY); } catch { /* No other storage is cleared. */ }
}
