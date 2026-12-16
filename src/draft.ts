import { assignees, channels, institutions, isValidDate, priorities, services, type InstitutionId, type MailInput } from './domain.ts';
import { DEMO_ROLES } from './demo-session.ts';

export type DraftScope = { institutionId: InstitutionId; actor?: string; replyToId?: string };
export type DraftContent = {
  values: MailInput;
  destinationChoice: string;
  deadlineEdited: boolean;
  senderEdited: boolean;
  recipientEdited: boolean;
};
type Snapshot = DraftContent & { version: 1; savedAt: string; profile: string };
type DraftResult =
  | { status: 'empty' | 'unavailable' | 'invalid' }
  | { status: 'saved' | 'memory'; draft: Snapshot };

const namespace = 'sigcp:draft:v1:';
const maxLength = 16000;
// A denied storage permission or a full browser quota should not destroy the
// current draft on closing the dialog. This fallback lasts only until reload.
const ephemeral = new Map<string, string | null>();

function identity(scope: DraftScope) {
  const owner = institutions.find(item => item.id === scope.institutionId);
  if (!owner) throw Error('Administration inconnue.');
  const agent = 'Agent pilote ' + owner.code.slice(-1);
  const actor = scope.actor ?? agent;
  const profile = actor === agent ? DEMO_ROLES[0] : DEMO_ROLES.find(role => role === actor);
  if (!profile) throw Error('Profil inconnu.');
  const reply = scope.replyToId;
  if (reply !== undefined && (typeof reply !== 'string' || !reply.trim() || reply.length > 120 || reply !== reply.trim() || reply.includes('\0'))) {
    throw Error('Référence d’origine invalide.');
  }
  const context = reply === undefined ? 'new' : 'reply:' + encodeURIComponent(reply);
  return { profile, key: namespace + owner.id + ':' + encodeURIComponent(profile) + ':' + context };
}

function hasFields(value: unknown, fields: string[]): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).length === fields.length
    && fields.every(field => Object.hasOwn(value, field));
}

function textField(value: unknown, max: number, multiline = false) {
  return typeof value === 'string' && value.length <= max && !value.includes('\0')
    && (multiline || !/[\r\n]/.test(value));
}

const choice = (list: readonly string[], value: unknown) => typeof value === 'string' && list.includes(value);

// Incomplete fields and temporarily inconsistent deadlines are deliberate.
// Business validation runs again on submit, never on a restored approval.
function parse(raw: string, scope: DraftScope, profile: string): Snapshot | null {
  if (typeof raw !== 'string' || raw.length > maxLength) return null;
  let data: unknown;
  try { data = JSON.parse(raw); } catch { return null; }
  if (!hasFields(data, ['version', 'profile', 'savedAt', 'values', 'destinationChoice', 'deadlineEdited', 'senderEdited', 'recipientEdited'])
    || data.version !== 1 || data.profile !== profile || typeof data.savedAt !== 'string'
    || typeof data.deadlineEdited !== 'boolean' || typeof data.senderEdited !== 'boolean' || typeof data.recipientEdited !== 'boolean'
    || (data.destinationChoice !== '' && !institutions.some(item => item.id === data.destinationChoice))) return null;
  const time = Date.parse(data.savedAt);
  if (!Number.isFinite(time) || time < 0 || time > Date.now() + 60000 || new Date(time).toISOString() !== data.savedAt) return null;
  const fields = ['institutionId', 'kind', 'subject', 'sender', 'recipient', 'service', 'priority', 'date', 'dueDate', 'assignee', 'channel', 'notes'];
  if (scope.replyToId !== undefined) fields.push('replyToId');
  const v = data.values;
  if (!hasFields(v, fields) || v.institutionId !== scope.institutionId || v.replyToId !== scope.replyToId
    || (v.kind !== 'entrant' && v.kind !== 'sortant') || (scope.replyToId && v.kind !== 'sortant')
    || !textField(v.subject, 180) || !textField(v.sender, 120) || !textField(v.recipient, 120) || !textField(v.notes, 1500, true)
    || !choice(services, v.service) || !choice(priorities, v.priority) || !choice(channels, v.channel) || !choice(assignees, v.assignee)
    || (v.date !== '' && !isValidDate(v.date)) || (v.dueDate !== '' && !isValidDate(v.dueDate))) return null;
  return data as unknown as Snapshot;
}

export function readDraft(scope: DraftScope): DraftResult {
  const { key, profile } = identity(scope);
  try {
    const fallback = ephemeral.has(key);
    const raw = fallback ? ephemeral.get(key) : sessionStorage.getItem(key);
    if (raw == null) return { status: fallback ? 'unavailable' : 'empty' };
    const draft = parse(raw, scope, profile);
    if (!draft) return { status: 'invalid' };
    return { status: fallback ? 'memory' : 'saved', draft };
  } catch { return { status: 'unavailable' }; }
}

export function saveDraft(scope: DraftScope, content: DraftContent): DraftResult {
  const { key, profile } = identity(scope);
  const raw = JSON.stringify({ ...content, profile, version: 1, savedAt: new Date().toISOString() });
  const draft = parse(raw, scope, profile);
  if (!draft) return { status: 'invalid' };
  try {
    sessionStorage.setItem(key, raw);
    if (sessionStorage.getItem(key) === raw) {
      ephemeral.delete(key);
      return { status: 'saved', draft };
    }
  } catch { /* Keep the latest input in memory for this page. */ }
  ephemeral.set(key, raw);
  return { status: 'memory', draft };
}

function remove(key: string) {
  try {
    sessionStorage.removeItem(key);
    if (sessionStorage.getItem(key) === null) {
      ephemeral.delete(key);
      return true;
    }
  } catch { /* A previous value might still exist after a reload. */ }
  ephemeral.set(key, null);
  return false;
}

export function deleteDraft(scope: DraftScope) {
  return remove(identity(scope).key);
}

export function clearInstitutionDrafts(institutionId: InstitutionId): boolean {
  if (!institutions.some(item => item.id === institutionId)) return false;
  const prefix = namespace + institutionId + ':';
  const keys = new Set(ephemeral.keys());
  let complete = true;
  try {
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (key !== null) keys.add(key);
    }
  } catch { complete = false; }
  for (const key of keys) {
    if (key.startsWith(prefix) && !remove(key)) complete = false;
  }
  return complete;
}
