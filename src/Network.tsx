import { useEffect, useMemo, useState } from 'react';
import { Building2, CheckCheck, CircleCheck, Clock3, Download, FileText, History, Network as NetworkIcon, Plus, Radio, RotateCcw, Send, ShieldCheck, Unplug } from 'lucide-react';
import { institutionFor, institutions } from './domain.ts';
import type { InstitutionId, Mail } from './domain.ts';
import { advanceExchange, exchangeStatuses, isExchangeEligible, prepareExchange, routeExchange, seedExchanges } from './exchange.ts';
import { exchangeKey, readJournal, saveJournal } from './registry.ts';
import type { DemoExchange, ExchangeStatus } from './exchange.ts';
import { receiptForExchange, type Incoming } from './inbox.ts';
import { Mailbox } from './WorkspaceTools';
import { Notice, Modal, Empty, Status, download, formatTime } from './ui';

type Institution = typeof institutions[number];
export interface NetworkProps {
  incoming: Incoming[];
  revision: number;
  onAccept: (delivery: Incoming) => boolean;
  institutionId: InstitutionId; items: Mail[]; onCreate: (institution: Institution) => void; onOpen: (mail: Mail) => void; notify: (message: string) => void; readOnly?: boolean; }
interface InitialState { exchanges: DemoExchange[]; error: string | null; missing: boolean; corrupt: boolean; }
// Never turn a newly written letter into a pre-completed sample on first visit.
const initialScenarios = (items: Mail[]) => seedExchanges(items.filter(mail => mail.id.startsWith('demo-')));
const canShare = (entry: DemoExchange) => !entry.id.startsWith('exchange-seed-') &&
  (entry.status === 'Préparé' || entry.status === 'Échec');

function loadExchanges(institutionId: InstitutionId, items: Mail[]): InitialState {
  try {
    const parsed = readJournal(institutionId, items);
    if (parsed.error) return { exchanges: [], error: parsed.error, missing: false, corrupt: true };
    return { exchanges: parsed.items ?? initialScenarios(items), error: null, missing: parsed.items === null, corrupt: false };
  } catch { return { exchanges: initialScenarios(items), error: 'Le stockage local est indisponible. Les scénarios affichés ne sont pas encore enregistrés.', missing: true, corrupt: false }; }
}
const actionLabels: Record<ExchangeStatus, string> = {
  'Préparé': 'Simuler la transmission', 'Transmis': 'Simuler la réception', 'Reçu': 'Confirmer l’accusé fictif',
  'Échec': 'Relancer la simulation', 'Accusé confirmé': 'Scénario terminé',
};
const institutionName = (id: string) => institutions.find(institution => institution.id === id)?.name ?? 'Institution fictive inconnue';

export function Network({ incoming, revision, onAccept, institutionId, items, onCreate, onOpen, notify, readOnly = false }: NetworkProps) {
  const owner = institutionFor(institutionId);
  const storageKey = exchangeKey(institutionId);
  const [initial] = useState(() => loadExchanges(institutionId, items));
  const [exchanges, setExchanges] = useState(initial.exchanges);
  const [storageError, setStorageError] = useState<string | null>(initial.error);
  const [corrupt, setCorrupt] = useState(initial.corrupt);
  const eligible = items.filter(mail => mail.institutionId === institutionId && isExchangeEligible(mail));
  const [mailId, setMailId] = useState(eligible[0]?.id ?? '');
  const [destinationId, setDestinationId] = useState<string>(() => owner.connected ? institutions.find(item => item.connected && item.id !== owner.id)?.id ?? '' : '');
  const [formError, setFormError] = useState('');
  const [statusFilter, setStatusFilter] = useState<ExchangeStatus | ''>('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const selected = exchanges.find(exchange => exchange.id === selectedId);
  const receipts = useMemo(() => new Map(exchanges.filter(item => item.routed)
    .map(item => [item.id, receiptForExchange(item)] as const)), [exchanges, revision]);
  const selectedReceipt = selected && receipts.get(selected.id);
  const selectedMail = eligible.find(mail => mail.id === mailId);
  const validDestination = Boolean(selectedMail && institutions.some(institution => institution.id === destinationId && institution.connected && institution.id !== selectedMail.institutionId));
  const connected = institutions.filter(institution => institution.connected).length;
  const confirmed = exchanges.filter(exchange => exchange.status === 'Accusé confirmé').length;
  const visible = exchanges.filter(exchange => !statusFilter || exchange.status === statusFilter).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  useEffect(() => {
    if (!initial.missing || initial.corrupt || readOnly) return;
    try {
      const fresh = readJournal(institutionId, items);
      if (fresh.error) { setStorageError(fresh.error); setCorrupt(true); return; }
      if (fresh.items) setExchanges(fresh.items);
      else saveJournal(institutionId, items, initial.exchanges);
      setStorageError(null);
    }
    catch { setStorageError('Le navigateur refuse l’enregistrement local des échanges. Réessayez après avoir autorisé le stockage du site.'); }
  }, [initial, readOnly, institutionId]);
  useEffect(() => {
    const mail = eligible.find(item => item.id === mailId);
    if (!mail) {
      if (mailId) { setMailId(''); setDestinationId(''); setFormError(''); }
      return;
    }
    if (destinationId && !institutions.some(institution => institution.id === destinationId && institution.connected && institution.id !== mail.institutionId)) {
      setDestinationId(''); setFormError('');
    }
  }, [items, mailId, destinationId]);
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key !== storageKey && event.key !== null) return;
      const updated = loadExchanges(institutionId, items);
      setExchanges(updated.exchanges); setStorageError(updated.error); setCorrupt(updated.corrupt); setSelectedId(null);
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [items, institutionId, storageKey]);

  function persist(next: DemoExchange[], recovery = false): boolean {
    if (readOnly) { setFormError('Consultation seule : réparez le registre local avant de préparer ou modifier un échange.'); return false; }
    if (corrupt && !recovery) { setFormError('Réinitialisez d’abord les scénarios locaux endommagés pour préparer ou faire évoluer un échange.'); return false; }
    try {
      const latest = readJournal(institutionId, items);
      if ((!recovery && latest.error) || (latest.items && JSON.stringify(latest.items) !== JSON.stringify(exchanges))) {
        setSelectedId(null); setResetOpen(false);
        setStorageError(latest.error); setCorrupt(Boolean(latest.error)); setExchanges(latest.items ?? []);
        notify('Le journal a changé. Vérifiez la dernière version avant de réessayer.');
        return false;
      }
      saveJournal(institutionId, items, next);
      setExchanges(next); setStorageError(null); setCorrupt(false); return true;
    } catch { setStorageError('L’enregistrement local a échoué. La modification n’a pas été appliquée ; vérifiez la disponibilité du stockage.'); return false; }
  }
  function advance(exchange: DemoExchange) {
    if (readOnly) { notify('Consultation seule : réparez le registre local avant de modifier un échange.'); return; }
    const current = exchanges.find(item => item.id === exchange.id);
    if (!current) { notify('Ce scénario local n’est plus disponible.'); return; }
    if (current.routed && current.status === 'Transmis' && !receiptForExchange(current)) {
      notify('Le destinataire doit d’abord enregistrer ce courrier dans son registre.'); return;
    }
    const result = advanceExchange(current);
    if (!result.ok) { notify(result.error); return; }
    if (persist(exchanges.map(item => item.id === current.id ? result.value : item))) notify(`${result.value.status} — simulation locale enregistrée, aucun envoi réel.`);
  }
  function transmit(entry: DemoExchange) {
    if (readOnly || corrupt || !canShare(entry)) return;
    const source = items.find(m => m.id === entry.mailId && m.institutionId === institutionId);
    if (!source || !isExchangeEligible(source)) {
      notify('Ce courrier n’est plus disponible pour la transmission.'); return;
    }
    const result = routeExchange(entry);
    if (!result.ok) { notify(result.error); return; }
    if (persist(exchanges.map(item => item.id === entry.id ? result.value : item))) {
      notify('Courrier mis à disposition de ' + institutionName(entry.destinationId) + ' dans ce navigateur.');
    }
  }
  function action(entry: DemoExchange, modal = false) {
    if (entry.status === 'Accusé confirmé') return modal
      ? <span className="badge green"><CircleCheck size={16} /> Scénario local terminé</span> : null;
    if (canShare(entry)) return modal
      ? <button type="button" className="primary" disabled={readOnly || corrupt} onClick={() => transmit(entry)}><Send size={17} />Transmettre au partenaire</button>
      : <button type="button" className="secondary" disabled={readOnly || corrupt} onClick={() => setSelectedId(entry.id)}><Send size={16} />Vérifier la transmission</button>;
    const waiting = entry.routed && entry.status === 'Transmis';
    if (waiting && !receipts.get(entry.id)) return <span className="delivery-awaiting" role="status">En attente de réception</span>;
    return <button type="button" className={modal ? 'primary' : 'secondary'} onClick={() => advance(entry)} disabled={corrupt || readOnly}>
      {entry.status === 'Échec' ? <RotateCcw size={16} /> : <CheckCheck size={16} />}
      {waiting ? 'Constater la réception' : actionLabels[entry.status]}
    </button>;
  }
  function exportJournal() {
    download(JSON.stringify({ product: 'SIGCP', institutionId, environment: 'Démonstration locale', simulation: true, exportedAt: new Date().toISOString(), disclaimer: 'Journal local modifiable. Aucune preuve de transmission, de signature ou de réception officielle.', exchanges }, null, 2), 'SIGCP-journal-echanges-fictifs.json', 'application/json;charset=utf-8');
  }
  return <div className="network-module">
    <Mailbox incoming={incoming} readOnly={readOnly} onAccept={onAccept} />
    <section className="network-banner" aria-labelledby="network-vision-title">
      <div><div className="section-overline">SIGCP · ÉCHANGES · VISION NATIONALE</div><h2 id="network-vision-title">Relier les institutions.<br />Préserver la confiance.</h2><p>Explorez le parcours d’une correspondance entre espaces fictifs, de sa préparation à l’accusé de réception.</p><div className="network-caption"><span><Radio size={15} aria-hidden="true" /> {connected} {connected > 1 ? 'espaces fictifs connectés' : 'espace fictif connecté'}</span><span><CheckCheck size={15} aria-hidden="true" /> {confirmed} {confirmed > 1 ? 'accusés simulés' : 'accusé simulé'}</span></div></div><div className="network-symbol" aria-hidden="true"><NetworkIcon size={76} strokeWidth={1.1} /><span>NSEN / PILOTE</span></div>
    </section>
    <Notice><strong>Simulation dans ce navigateur uniquement.</strong> Les scénarios fournis restent privés. Seule une transmission explicite rend un nouveau courrier visible au partenaire local. Aucun envoi externe, aucune signature officielle.</Notice>
    {!owner.connected && <Notice><strong>{owner.name} est déconnectée du réseau d’échange.</strong> Son registre reste disponible. Les simulations de transmission ne sont pas proposées à cette administration.</Notice>}
    {readOnly && <Notice danger><span role="status">Consultation seule : réparez le registre local avant de préparer ou modifier un échange.</span></Notice>}
    {storageError && <Notice danger><div role="alert">{storageError}</div><button type="button" className="secondary" disabled={readOnly} onClick={() => setResetOpen(true)}><RotateCcw size={16} /> Réinitialiser les scénarios fictifs</button></Notice>}

    <section aria-labelledby="directory-title">
      <div className="section-title"><div><div className="section-overline">ANNUAIRE DE DÉMONSTRATION</div><h2 id="directory-title">Trois espaces, un parcours commun</h2></div><span className="subtle-chip">Institutions entièrement fictives</span></div>
      <div className="institution-grid">{institutions.map(institution => <article className="institution-card" key={institution.id}>
        <div className="institution-card-top"><div className="institution-monogram" aria-hidden="true">{institution.code}</div><span className={`badge ${institution.connected ? 'green' : 'amber'}`}>{institution.connected ? 'Pilote connecté' : 'Non connecté'}</span></div>
        <span className="section-overline">{institution.type}</span><h3>{institution.name}</h3><p>{institution.description}.</p>
        <div className="network-caption"><Building2 size={16} aria-hidden="true" /><span>Identifiant fictif · {institution.code}</span></div>
        {institution.id === institutionId ? <div className="network-caption"><ShieldCheck size={16} aria-hidden="true" /><span>Votre administration</span></div> : owner.connected && institution.connected ? <button type="button" className="secondary" disabled={readOnly} onClick={() => { if (!readOnly) onCreate(institution); }}><Plus size={16} /> Rédiger pour ce partenaire</button> : <div className="network-caption"><Unplug size={16} aria-hidden="true" /><span>Les deux administrations doivent être connectées pour simuler un échange.</span></div>}
      </article>)}</div>
    </section>

    {owner.connected && <section className="panel" aria-labelledby="exchange-prepare-title">
      <div className="panel-heading"><div><div className="section-overline">PRÉPARATION LOCALE</div><h2 id="exchange-prepare-title">Préparer un échange fictif</h2><p>Choisissez un courrier sortant déjà validé, puis un partenaire connecté.</p></div><Send size={23} aria-hidden="true" /></div>
      <form className="exchange-form" onSubmit={event => {
        event.preventDefault(); setFormError('');
        if (readOnly) { setFormError('Consultation seule : réparez le registre local avant de préparer ou modifier un échange.'); return; }
        const mail = eligible.find(item => item.id === mailId);
        if (!mail) { setFormError('Sélectionnez un courrier sortant validé ou expédié avant de préparer le scénario.'); return; }
        const result = prepareExchange(mail, destinationId, exchanges);
        if (!result.ok) { setFormError(result.error); return; }
        const duplicate = exchanges.some(exchange => exchange.idempotencyKey === result.value.idempotencyKey);
        if (duplicate) { setSelectedId(result.value.id); notify('Ce courrier possède déjà un échange pour ce destinataire. Le scénario existant a été ouvert sans créer de doublon.'); return; }
        if (persist([result.value, ...exchanges])) { setSelectedId(result.value.id); notify('Échange fictif préparé et enregistré dans ce navigateur. Aucun envoi effectué.'); }
      }}>
        <div className="form-grid"><label>Courrier sortant validé<select value={mailId} disabled={readOnly} onChange={event => { const nextId = event.target.value; const mail = eligible.find(item => item.id === nextId); setMailId(nextId); setFormError(''); if (!mail || !institutions.some(institution => institution.id === destinationId && institution.connected && institution.id !== mail.institutionId)) setDestinationId(''); }} required aria-describedby="exchange-eligibility"><option value="">Sélectionner un dossier fictif</option>{eligible.map(mail => <option key={mail.id} value={mail.id}>{mail.ref} · {mail.subject}</option>)}</select></label>
          <label>Institution destinataire<select value={destinationId} disabled={readOnly} onChange={event => { setDestinationId(event.target.value); setFormError(''); }} required><option value="">Choisir une institution destinataire</option>{institutions.map(institution => <option key={institution.id} value={institution.id} disabled={!institution.connected || institution.id === selectedMail?.institutionId}>{institution.name}{!institution.connected ? ' · non connectée' : institution.id === selectedMail?.institutionId ? ' · institution émettrice' : ''}</option>)}</select></label></div>
        <p id="exchange-eligibility">{eligible.length ? `${eligible.length} ${eligible.length > 1 ? 'courriers éligibles' : 'courrier éligible'}. Si un échange existe déjà pour ce courrier et ce destinataire, vous le retrouverez sans créer de doublon.` : 'Aucun courrier sortant validé ou expédié avec une institution émettrice connectée. Faites évoluer un dossier ou vérifiez son propriétaire institutionnel.'}</p>
        {formError && <Notice danger><span role="alert">{formError}</span></Notice>}
        <div className="form-actions">{selectedMail && <button type="button" className="secondary" onClick={() => onOpen(selectedMail)}><FileText size={16} /> Consulter le courrier</button>}<button type="submit" className="primary" disabled={!validDestination || corrupt || readOnly}><Plus size={17} /> Préparer le scénario</button></div>
      </form>
    </section>}

    <section className="panel" aria-labelledby="exchange-list-title">
      <div className="panel-heading"><div><div className="section-overline">SUIVI DES SCÉNARIOS</div><h2 id="exchange-list-title">Journal des échanges fictifs</h2><p>Historique conservé localement, modifiable et sans valeur de preuve.</p></div><button type="button" className="secondary" onClick={exportJournal} disabled={corrupt}><Download size={16} /> Exporter le journal</button></div>
      <div className="exchange-form"><label>Filtrer les échanges par statut<select value={statusFilter} onChange={event => setStatusFilter(event.target.value as ExchangeStatus | '')}><option value="">Tous les scénarios · {exchanges.length}</option>{exchangeStatuses.map(status => <option key={status}>{status}</option>)}</select></label></div>
      <div className="exchange-list">{visible.length ? visible.map(exchange => <article className="exchange-row" key={exchange.id}>
        <div><div className="network-caption"><span>{exchange.mailRef}</span><span className="badge slate">{exchange.routed ? 'PARTENAIRE LOCAL' : 'SIMULATION LOCALE'}</span></div><h3>{exchange.subject}</h3><p>{institutionName(exchange.sourceId)} · vers {institutionName(exchange.destinationId)}</p><div className="network-caption"><Clock3 size={14} aria-hidden="true" /><span>Dernière étape · {formatTime(exchange.updatedAt)}</span></div></div>
        <div className="exchange-status"><Status value={exchange.status} /><button type="button" className="secondary" onClick={() => setSelectedId(exchange.id)}><History size={16} /> Historique</button>{action(exchange)}</div>
      </article>) : <Empty title={corrupt ? 'Scénarios locaux à récupérer' : 'Aucun échange dans cette sélection'} description={corrupt ? 'Réinitialisez les scénarios fictifs avant de poursuivre.' : 'Préparez un courrier éligible ou choisissez un autre filtre de statut.'} />}</div>
    </section>

    {selected && <Modal title={`Échange fictif · ${selected.mailRef}`} onClose={() => setSelectedId(null)} wide>
      <Notice>Ce journal décrit uniquement une simulation locale. « Transmis » ne signifie pas « reçu » ; aucun accusé officiel n’est généré.</Notice><h2>{selected.subject}</h2><dl><dt>Institution émettrice fictive</dt><dd>{institutionName(selected.sourceId)}</dd><dt>Institution destinataire fictive</dt><dd>{institutionName(selected.destinationId)}</dd><dt>Statut du scénario</dt><dd><Status value={selected.status} /></dd><dt>Identifiant local</dt><dd>{selected.id}</dd></dl>
      <ol className="timeline">{selected.history.map((entry, index) => <li key={`${entry.date}-${index}`}><span className="badge slate">Étape {index + 1} · {entry.status}</span><strong>{entry.label}</strong><small>{formatTime(entry.date)}</small></li>)}</ol>
      {canShare(selected) && <p className="delivery-scope">En transmettant ce courrier, vous partagez son objet, sa référence, votre administration et la date de transmission avec <strong>{institutionName(selected.destinationId)}</strong> dans ce navigateur. Les observations, agents et pièces restent dans votre espace.</p>}
      {selectedReceipt && <p className="delivery-receipt" role="status"><CircleCheck size={18} /> Enregistré par le destinataire sous <strong>{selectedReceipt.ref}</strong> · {formatTime(selectedReceipt.date)}</p>}
      <div className="form-actions">{items.some(mail => mail.id === selected.mailId) && <button type="button" className="secondary" onClick={() => { const mail = items.find(item => item.id === selected.mailId); if (mail) { setSelectedId(null); onOpen(mail); } }}><FileText size={16} /> Voir le courrier</button>}{action(selected, true)}</div>
    </Modal>}
    {resetOpen && <Modal title="Réinitialiser les échanges fictifs ?" onClose={() => setResetOpen(false)}><p>Les scénarios d’échange de {owner.name} seront remplacés par les exemples initiaux. Les courriers du registre ne seront pas modifiés.</p><div className="form-actions"><button type="button" className="secondary" onClick={() => setResetOpen(false)}>Annuler</button><button type="button" className="primary" disabled={readOnly} onClick={() => { if (persist(initialScenarios(items), true)) { setResetOpen(false); setSelectedId(null); setFormError(''); notify('Scénarios d’échange fictifs réinitialisés et enregistrés localement.'); } }}><RotateCcw size={17} /> Réinitialiser les scénarios</button></div></Modal>}
  </div>;
}
export default Network;

