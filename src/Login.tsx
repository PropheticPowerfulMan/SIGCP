import { useId, useRef, useState, type FormEvent } from 'react';
import {
  Archive,
  Building2,
  Check,
  CircleHelp,
  Download,
  Eye,
  EyeOff,
  FileText,
  Fingerprint,
  GitBranch,
  Inbox,
  KeyRound,
  LockKeyhole,
  LogIn,
  Mail,
  ShieldCheck,
  UsersRound,
} from 'lucide-react';
import { Modal } from './ui';
import { PresentationDownload } from './PresentationDownload';
import './login.css';
import {APP_VERSION} from './version';
import { DEMO_PASSWORD, MAX_DEMO_EMAIL_LENGTH, MAX_DEMO_PASSWORD_LENGTH, demoAccountForRole, validateDemoCredentials, type DemoCredentialErrors, type DemoCredentialField } from './demo-auth.ts';

export interface LoginProps {
  onEnter: (role?: string) => void;
  onInstall?: () => void;
}

const emblem = '/SIGCP/brand/emblem-presidence.jpg';
const profiles = [
  {
    name: 'Agent pilote',
    initials: 'AP',
    description: 'Enregistrer et suivre les dossiers fictifs.',
  },
  {
    name: 'Responsable du courrier',
    initials: 'RC',
    description: 'Présenter la coordination des services pilotes.',
  },
  {
    name: 'Autorité de validation',
    initials: 'AV',
    description: 'Examiner et valider les courriers fictifs.',
  },
] as const;

/** Entry to the synthetic pilot. It does not authenticate an institutional identity. */
export function Login({ onEnter, onInstall }: LoginProps) {
  const selectId = useId();
  const descriptionId = useId();
  const emailId = useId();
  const passwordId = useId();
  const errorTitleId = useId();
  const profileInput = useRef<HTMLSelectElement>(null);
  const emailInput = useRef<HTMLInputElement>(null);
  const passwordInput = useRef<HTMLInputElement>(null);
  const [profileName, setProfileName] = useState<string>(profiles[0].name);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [credentialsLoaded, setCredentialsLoaded] = useState(false);
  const [identityInfo, setIdentityInfo] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<DemoCredentialErrors>({});
  const profile = profiles.find((item) => item.name === profileName) ?? profiles[0];
  const demoAccount = demoAccountForRole(profileName);

  function clearFeedback() { setError(''); setFieldErrors({}); setCredentialsLoaded(false); }
  function focusField(field: DemoCredentialField) {
    const input = field === 'profile' ? profileInput.current : field === 'email' ? emailInput.current : passwordInput.current;
    input?.focus({ preventScroll: true });
    input?.scrollIntoView({ block: 'center', behavior: 'auto' });
  }
  function loadDemoCredentials() {
    if (!demoAccount) return;
    setEmail(demoAccount.email);
    setPassword(DEMO_PASSWORD);
    setPasswordVisible(false);
    setError(''); setFieldErrors({}); setCredentialsLoaded(true);
    emailInput.current?.focus({ preventScroll: true });
  }

  function enter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    const result = validateDemoCredentials({ role: profileName, email, password });
    if (!result.ok) {
      setFieldErrors(result.errors);
      setError(result.message);
      const field = (['profile', 'email', 'password'] as const).find(name => result.errors[name]);
      if (field) requestAnimationFrame(() => focusField(field));
      return;
    }
    try {
      setEmail(''); setPassword(''); setPasswordVisible(false); setFieldErrors({});
      onEnter(result.role);
    } catch {
      setError('L’espace de démonstration n’a pas pu s’ouvrir. Réessayez dans quelques instants.');
    }
  }

  return (
    <div className="login-page">
      <a className="login-skip" href="#login-access" onClick={(event) => { event.preventDefault(); const access = document.getElementById('login-access'); access?.focus(); access?.scrollIntoView({ block: 'start' }); }}>Aller à l’accès au pilote</a>
      <div className="login-country-line" aria-hidden="true"><i /><i /><i /></div>

      <header className="login-header">
        <div className="login-brand">
          <img src={emblem} alt="Emblème fourni de la Présidence de la République démocratique du Congo" width="60" height="60" />
          <span><strong>IMPERIUM<span> RDC</span></strong><small className="login-brand-description">SYSTÈME INTÉGRÉ DE GESTION DES COURRIERS PRÉSIDENTIELS</small><span className="login-brand-context">Présidence de la République<small>Secrétariat Général · DANTIC</small></span></span>
        </div>
        <div className="login-header-context"><span className="login-pilot-dot" /><span>ESPACE DE DÉMONSTRATION</span></div>
      </header>

      <main className="login-main">
        <section className="login-access" id="login-access" tabIndex={-1} aria-labelledby="login-title">
          <div className="login-access-inner">
            <span className="rdc-watermark rdc-login-watermark" aria-hidden="true" />
            <span className="login-access-label"><span /> ACCÈS DE DÉMONSTRATION</span>
            <h1 id="login-title">Connexion au pilote</h1>
            <p className="login-intro">Utilisez uniquement les identifiants fictifs fournis.</p>

            <form className="login-form" onSubmit={enter} noValidate autoComplete="off">
              <label htmlFor={selectId}>Profil de démonstration</label>
              <div className="login-select-wrap"><UsersRound size={20} aria-hidden="true" /><select ref={profileInput} id={selectId} value={profileName} onChange={(event) => {
                const account = demoAccountForRole(event.target.value);
                if (!account) return;
                setProfileName(account.role); setEmail(account.email); setPassword(''); setPasswordVisible(false); clearFeedback();
              }} aria-invalid={Boolean(fieldErrors.profile)} aria-describedby={`${descriptionId}${fieldErrors.profile ? ` ${selectId}-error` : ''}`}>{profiles.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}</select></div>
              <p className="login-profile-description" id={descriptionId}>{profile.description}</p>
              {fieldErrors.profile && <p className="login-field-error" id={`${selectId}-error`}>{fieldErrors.profile}</p>}

              <div className="login-demo-access">
                <button type="button" className="secondary login-fill-demo" onClick={loadDemoCredentials}><KeyRound size={16} aria-hidden="true"/>{credentialsLoaded ? <><span className="sr-only">Utiliser les identifiants de démonstration</span><span aria-hidden="true">Identifiants renseignés</span><Check size={16} aria-hidden="true"/></> : "Utiliser les identifiants de démonstration"}</button>
                <p className="login-demo-public">Mot de passe public : <code>{DEMO_PASSWORD}</code></p>
                <p className="sr-only" role="status">{credentialsLoaded ? 'Les identifiants fictifs du profil sélectionné sont chargés.' : ''}</p>
              </div>

              <div className="login-credential-field">
                <label htmlFor={emailId}>Adresse e-mail de démonstration</label>
                <div className="login-field-wrap" data-invalid={Boolean(fieldErrors.email)}><Mail size={19} aria-hidden="true"/><input ref={emailInput} id={emailId} name="demo-email" data-testid="demo-login-email" type="email" value={email} maxLength={MAX_DEMO_EMAIL_LENGTH} placeholder={demoAccount?.email} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} inputMode="email" required aria-invalid={Boolean(fieldErrors.email)} aria-describedby={`${emailId}-hint${fieldErrors.email ? ` ${emailId}-error` : ''}`} onChange={event => { setEmail(event.target.value); clearFeedback(); }}/></div>
                <p className="sr-only" id={`${emailId}-hint`}>Utilisez l’adresse fictive du profil, terminée par .test.</p>
                {fieldErrors.email && <p className="login-field-error" id={`${emailId}-error`}>{fieldErrors.email}</p>}
              </div>
              <div className="login-credential-field">
                <label htmlFor={passwordId}>Mot de passe de démonstration</label>
                <div className="login-field-wrap" data-invalid={Boolean(fieldErrors.password)}><LockKeyhole size={19} aria-hidden="true"/><input ref={passwordInput} id={passwordId} name="demo-password" data-testid="demo-login-password" type={passwordVisible ? 'text' : 'password'} value={password} maxLength={MAX_DEMO_PASSWORD_LENGTH} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} required aria-invalid={Boolean(fieldErrors.password)} aria-describedby={`${passwordId}-hint${fieldErrors.password ? ` ${passwordId}-error` : ''}`} onChange={event => { setPassword(event.target.value); clearFeedback(); }}/><button className="login-password-toggle" type="button" aria-label={passwordVisible ? 'Masquer le mot de passe de démonstration' : 'Afficher le mot de passe de démonstration'} aria-pressed={passwordVisible} onClick={() => setPasswordVisible(value => !value)}>{passwordVisible ? <EyeOff size={19} aria-hidden="true"/> : <Eye size={19} aria-hidden="true"/>}</button></div>
                <p className="sr-only" id={`${passwordId}-hint`}>Utilisez uniquement le mot de passe fictif indiqué ci-dessus.</p>
                {fieldErrors.password && <p className="login-field-error" id={`${passwordId}-error`}>{fieldErrors.password}</p>}
              </div>

              {error && <div className="login-error login-error-summary" role="alert" aria-labelledby={errorTitleId}>
                <p id={errorTitleId}>{error}</p>
                {Object.keys(fieldErrors).length > 0 && <ul>{(['profile', 'email', 'password'] as const).filter(field => fieldErrors[field]).map(field => <li key={field}><button type="button" onClick={() => focusField(field)}>{fieldErrors[field]}</button></li>)}</ul>}
              </div>}
              <button className="login-enter" type="submit"><LogIn size={19} />Ouvrir la démonstration</button>
              <p className="login-no-credentials"><LockKeyhole size={14} aria-hidden="true"/>Aucun identifiant n’est transmis ni enregistré.</p>
            </form>

            <PresentationDownload />

            {onInstall && <button className="login-install" type="button" onClick={onInstall}><span className="login-install-icon"><Download size={20} /></span><span><strong>Installer l’application</strong><small>Retrouver IMPERIUM RDC depuis votre appareil</small></span><span className="login-install-tag">PWA</span></button>}

            <div className="login-institutional"><span className="login-institutional-icon"><ShieldCheck size={20} /></span><div><h2>Connexion institutionnelle</h2><p>L’identité OIDC, le MFA et les habilitations serveur sont prévus pour l’infrastructure cible.</p><button type="button" onClick={() => setIdentityInfo(true)}>Comprendre cet accès <CircleHelp size={14} /></button></div></div>

            <div className="login-demo-notice"><FileText size={18} /><p><strong>Des données fictives, un parcours concret.</strong> Ce pilote est une proposition technique non homologuée. Les profils servent à présenter les usages et ne constituent pas des habilitations de sécurité.</p></div>
          </div>
        </section>

        <section className="login-vision" aria-labelledby="login-vision-title">
          <div className="login-vision-grid" aria-hidden="true" />
          <div className="login-vision-content">
            <span className="rdc-watermark rdc-vision-watermark" aria-hidden="true" />
            <div className="login-institution"><span>RÉPUBLIQUE DÉMOCRATIQUE DU CONGO</span><strong>Présidence de la République</strong><small>Secrétariat Général · DANTIC</small></div>
            <div className="login-editorial">
              <span className="login-overline">LA CONTINUITÉ DE L’ÉTAT COMMENCE PAR L’INFORMATION</span>
              <h2 id="login-vision-title">Une information maîtrisée.<br /><em>Une action mieux coordonnée.</em></h2>
              <p>De la réception à l’archivage, chaque correspondance trouve sa place. Chaque étape de traitement devient lisible.</p>
            </div>

            <div className="login-workflow-visual" aria-hidden="true">
              <div className="login-visual-orbit" />
              <div className="login-paper login-paper-back" />
              <div className="login-paper">
                <div className="login-paper-heading"><img src={emblem} alt="" width="42" height="42" /><span>IMPERIUM RDC<small>CORRESPONDANCE PILOTE</small></span></div>
                <div className="login-paper-rule" />
                <div className="login-paper-lines"><i /><i /><i /></div>
                <div className="login-paper-state"><span /><span>Dossier enregistré</span><Check size={15} /></div>
              </div>
              <div className="login-trace-card"><span className="login-trace-icon"><GitBranch size={19} /></span><div><strong>Un parcours, une trace.</strong><small>Réception · Traitement · Archivage</small></div><span className="login-trace-check"><Check size={13} /></span></div>
            </div>

            <div className="login-capabilities" role="group" aria-label="Parcours du pilote">
              <div><Inbox size={20} /><span>Courriers<small>Un registre organisé</small></span></div>
              <div><GitBranch size={20} /><span>Circuits<small>Des étapes lisibles</small></span></div>
              <div><Archive size={20} /><span>Archives<small>Une mémoire préservée</small></span></div>
            </div>
          </div>
          <div className="login-vision-footer"><span className="login-vision-rule" /><span>SOUVERAINETÉ · CONTINUITÉ · TRAÇABILITÉ</span></div>
        </section>
      </main>

      <footer className="login-footer"><span>IMPERIUM RDC <b>·</b> Version {APP_VERSION} <b>·</b> L’information au service de l’État.</span><span>Initiateur et concepteur : <strong>LOKALA LOMBOTO Jonathan</strong></span></footer>

      {identityInfo && <Modal title="Connexion institutionnelle" onClose={() => setIdentityInfo(false)}><div className="login-identity-intro"><ShieldCheck size={28} /><h3>Une identité vérifiée sur l’infrastructure cible.</h3><p>Cette démonstration n’est connectée à aucun annuaire institutionnel. Les comptes et le mot de passe affichés sont publics et fictifs ; leur vérification locale ouvre uniquement un espace à données de démonstration.</p></div><ul className="login-identity-list"><li><KeyRound size={20} /><div><strong>Identité institutionnelle</strong><p>Un fournisseur approuvé compatible OIDC assurera la connexion et la gestion des sessions.</p></div></li><li><Fingerprint size={20} /><div><strong>Authentification multifacteur</strong><p>Le MFA et les mécanismes de réauthentification devront être intégrés et vérifiés avant tout usage réel.</p></div></li><li><Building2 size={20} /><div><strong>Habilitations côté serveur</strong><p>Les rôles, services et classifications devront être contrôlés par le backend, indépendamment de l’interface.</p></div></li></ul><button type="button" className="login-info-close" onClick={() => setIdentityInfo(false)}>Revenir à l’accès au pilote</button></Modal>}
    </div>
  );
}

export default Login;
