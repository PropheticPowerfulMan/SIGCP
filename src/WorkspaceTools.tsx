import {useEffect, useMemo, useState} from 'react';
import {ArrowLeftRight, Building2, Check, Inbox, LogIn, MailPlus, ShieldCheck} from 'lucide-react';
import {institutionFor, institutions, type InstitutionId, type Mail} from './domain.ts';
import {pendingDeliveries, type Incoming} from './inbox.ts';
import {exchangeKey, mailKey} from './registry.ts';
import {Modal, formatTime} from './ui';
import './workspace-tools.css';

export function useDeliveries(owner: InstitutionId, items: Mail[]) {
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const keys = new Set(institutions.flatMap(i => [exchangeKey(i.id), mailKey(i.id)]));
    const refresh = () => setRevision(value => value + 1);
    function onStorage(event: StorageEvent) {
      if (event.key === null || keys.has(event.key)) refresh();
    }
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', refresh);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  const incoming = useMemo(() => {
    if (!institutionFor(owner).connected) return [];
    try { return pendingDeliveries(owner, items); } catch { return []; }
  }, [owner, items, revision]);
  return { incoming, revision };
}

export function WorkspacePicker({ active, onClose, onChoose }: {
  active: InstitutionId; onClose: () => void; onChoose: (id: InstitutionId) => void;
}) {
  return <Modal title="Changer d’administration" onClose={onClose}>
    <p className="switch-intro">Choisissez votre espace. La session actuelle sera fermée et vous pourrez saisir les identifiants du nouveau compte.</p>
    <div className="switch-choices">
      {institutions.map(space => {
        const current = space.id === active;
        return <button key={space.id} type="button" className="switch-choice" disabled={current}
          onClick={() => onChoose(space.id)}>
          <span className="switch-monogram" aria-hidden="true">{space.code}</span>
          <span><strong>{space.name}</strong><small>{current ? 'Administration active' : space.connected ? 'Registre et échanges locaux' : 'Registre local uniquement'}</small></span>
          {current ? <Check size={20} aria-hidden="true"/> : <LogIn size={20} aria-hidden="true"/>}
        </button>;
      })}
    </div>
    <div className="switch-assurance"><ShieldCheck size={20} aria-hidden="true"/> Les dossiers enregistrés restent dans leur administration.</div>
    <div className="form-actions"><button type="button" className="secondary" onClick={onClose}>Rester dans mon espace</button></div>
  </Modal>;
}

export function Mailbox({incoming, readOnly, onAccept}: {
  incoming: Incoming[]; readOnly: boolean; onAccept: (delivery: Incoming) => boolean;
}) {
  const [failure,setFailure] = useState('');
  if (!incoming.length) return null;
  return <section className="panel delivery-inbox" aria-label="Courriers à réceptionner">
    <div className="delivery-title">
      <span className="delivery-stamp"><Inbox size={23} aria-hidden="true"/></span>
      <div><h2>Courriers à réceptionner <span>{incoming.length}</span></h2>
      <p>Enregistrez une copie dans vos courriers entrants. Elle recevra une référence propre à votre administration.</p></div>
    </div>
    {failure && <p role="alert" className="delivery-error">{failure}</p>}
    <ul>{incoming.map(delivery => <li key={delivery.id}>
      <div className="delivery-info"><span><Building2 size={15} aria-hidden="true"/>{institutionFor(delivery.sourceId).name}</span>
        <h3>{delivery.subject}</h3>
        <p>{delivery.mailRef} · {formatTime(delivery.sentAt)}</p>
      </div>
      <button type="button" className="primary" disabled={readOnly} onClick={() => {
        setFailure('');
        if (!onAccept(delivery)) setFailure('Réception impossible. Vérifiez que le courrier est toujours disponible et réessayez.');
      }}><MailPlus size={18} aria-hidden="true"/>Enregistrer la réception</button>
    </li>)}</ul>
  </section>;
}

export function IncomingAlert({count, onOpen}: {count: number; onOpen: () => void}) {
  if (!count) return null;
  return <button className="delivery-alert" type="button" onClick={onOpen}>
    <span className="delivery-stamp"><ArrowLeftRight size={20} aria-hidden="true"/></span>
    <span><strong>{count} courrier{count > 1 ? 's' : ''} à réceptionner</strong>
    <small>Réseau institutionnel · en attente d’enregistrement</small></span>
    <span className="delivery-open">Consulter</span>
  </button>;
}
