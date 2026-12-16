import { assignees, createMail, institutionFor, institutions, isValidMailRecord, services, shiftDate, today } from './domain.ts';
import type { InstitutionId, Mail, Result } from './domain.ts';
import { isRoutedExchange } from './exchange.ts';
import type { DemoExchange } from './exchange.ts';
import { readJournal, readRegistry } from './registry.ts';

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Public fields of the local delivery. Never spread a sender's mail or journal into this object. */
export type Incoming = {
  id: string;
  sourceId: InstitutionId;
  destinationId: InstitutionId;
  subject: string;
  mailRef: string;
  sentAt: string;
};

const receivedId = (id: string) => 'incoming-' + id;
const receiptLabel = (ref: string) => 'Réception par la passerelle de démonstration · Référence d’origine ' + ref;

/** Read-only projection. Only an explicitly transmitted envelope can cross a registry boundary. */
export function pendingDeliveries(institutionId: InstitutionId, items: readonly Mail[], store?: Store): Incoming[] {
  try {
    if (!institutionFor(institutionId).connected || items.some(item => item.institutionId !== institutionId)) return [];
    const known = new Set(items.map(item => item.id));
    const incoming: Incoming[] = [];
    for (const source of institutions) {
      if (!source.connected || source.id === institutionId) continue;
      const registry = readRegistry(source.id, store);
      if (registry.error) continue;
      const journal = readJournal(source.id, registry.items, store);
      if (journal.error || !journal.items) continue;
      // readJournal already checks owner, direction, ID, reference and subject.
      // Archiving an outgoing letter after transmission does not recall it.
      const validated = new Set(registry.items.filter(mail =>
        mail.kind === 'sortant' && mail.history.some(entry => entry.status === 'Validé')
      ).map(mail => mail.id));
      for (const exchange of journal.items) {
        if (exchange.routed !== true || exchange.status !== 'Transmis' ||
            exchange.destinationId !== institutionId || exchange.sourceId !== source.id ||
            !validated.has(exchange.mailId) || known.has(receivedId(exchange.id)) ||
            Date.parse(exchange.updatedAt) > Date.now()) continue;
        incoming.push({
          id: exchange.id, sourceId: source.id, destinationId: institutionId,
          subject: exchange.subject, mailRef: exchange.mailRef, sentAt: exchange.updatedAt,
        });
      }
    }
    return incoming.sort((a, b) => b.sentAt.localeCompare(a.sentAt));
  } catch {
    // Storage may be blocked or revoked. Do not synthesize cross-account deliveries.
    return [];
  }
}

/** Recheck both sides before preparing a local mail. Only the calling workspace may commit it. */
export function acceptDelivery(
  institutionId: InstitutionId, items: readonly Mail[], delivery: Incoming, actor: string, store?: Store,
): Result<Mail> {
  if (!delivery || delivery.destinationId !== institutionId ||
      items.some(item => !isValidMailRecord(item) || item.institutionId !== institutionId)) {
    return { ok: false, error: 'Cette remise ne correspond pas au registre de votre administration.' };
  }
  const current = pendingDeliveries(institutionId, items, store).find(item =>
    item.id === delivery.id && item.sourceId === delivery.sourceId && item.mailRef === delivery.mailRef &&
    item.subject === delivery.subject && item.sentAt === delivery.sentAt
  );
  if (!current) return { ok: false, error: 'Ce courrier a déjà été enregistré ou sa transmission n’est plus disponible.' };
  const id = receivedId(current.id);
  try {
    const saved = readRegistry(institutionId, store);
    if (saved.error) return { ok: false, error: saved.error };
    if (saved.items.some(item => item.id === id)) {
      return { ok: false, error: 'Ce courrier est déjà enregistré dans votre administration. Actualisez le registre.' };
    }
  } catch {
    return { ok: false, error: 'Le registre local est inaccessible. Vérifiez le stockage du navigateur.' };
  }
  const now = new Date();
  const date = today(now);
  const created = createMail({
    kind: 'entrant', institutionId, subject: current.subject,
    sender: institutionFor(current.sourceId).name, recipient: institutionFor(institutionId).name,
    service: services[0], priority: 'Normale', channel: 'Passerelle de démonstration',
    assignee: assignees[institutions.findIndex(item => item.id === institutionId)],
    date, dueDate: shiftDate(date, 7),
  }, items, now, actor);
  if (!created.ok) return created;
  const first = { ...created.value.history[0], label: receiptLabel(current.mailRef) };
  return { ok: true, value: { ...created.value, id, history: [first] } };
}

/** The sender sees only the destination's receipt reference and registration timestamp. */
export function receiptForExchange(exchange: DemoExchange, store?: Store): { ref: string; date: string } | null {
  if (!isRoutedExchange(exchange)) return null;
  const destination = institutions.find(item => item.id === exchange.destinationId);
  const source = institutions.find(item => item.id === exchange.sourceId);
  if (!destination?.connected || !source?.connected) return null;
  try {
    const registry = readRegistry(destination.id, store);
    if (registry.error) return null;
    const mail = registry.items.find(item => item.id === receivedId(exchange.id));
    if (!mail || mail.kind !== 'entrant' || mail.institutionId !== destination.id ||
        mail.channel !== 'Passerelle de démonstration' || mail.sender !== source.name ||
        mail.recipient !== destination.name || mail.subject !== exchange.subject.trim() ||
        mail.history[0].label !== receiptLabel(exchange.mailRef)) return null;
    const sent = [...exchange.history].reverse().find(entry => entry.status === 'Transmis');
    if (!sent || Date.parse(mail.history[0].date) < Date.parse(sent.date)) return null;
    return { ref: mail.ref, date: mail.history[0].date };
  } catch {
    return null;
  }
}
