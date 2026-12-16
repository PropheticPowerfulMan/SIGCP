import { useId, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Check, ChevronDown, CircleHelp, Download, Eye, EyeOff, KeyRound, LockKeyhole, Mail } from 'lucide-react';
import { Modal } from './ui';
import { PresentationDownload } from './PresentationDownload';
import { APP_VERSION } from './version';
import { DEMO_ROLES } from './demo-session.ts';
import { institutions, type InstitutionId } from './domain.ts';
import {
  MAX_DEMO_EMAIL_LENGTH, MAX_DEMO_PASSWORD_LENGTH, demoAccountForRole, validateDemoCredentials,
  type DemoCredentialErrors,
} from './demo-auth.ts';
import './login.css';

export interface LoginProps {
  onEnter: (role: string, institutionId: InstitutionId) => void;
  initialInstitution?: InstitutionId;
  onInstall?: () => void;
}

// A stationary engraved pattern keeps the form legible when the keyboard opens.
const engraving = (
  <svg className="sigcp-engraving" aria-hidden="true" focusable="false" viewBox="0 0 1440 940" preserveAspectRatio="none" fill="none">
    <g stroke="currentColor" strokeWidth=".85">
      {Array.from({ length: 36 }, (_, i) => (
        <path key={i} d={`M-20 ${140 + i * 12} C350 ${170 - i * 8}, 540 ${1130 + i * 6}, 1000 ${783 - i * 10} S1330 ${240 + i * 16}, 1460 ${350 + i * 9}`} />
      ))}
    </g>
    <g stroke="#dfbf7f" strokeWidth=".8">
      {Array.from({ length: 17 }, (_, i) => (
        <path key={i} d={`M-20 ${826 - i * 8} C350 ${964 + i * 3}, 340 ${250 + i * 19}, 900 ${350 - i * 9} S1240 ${580 - i * 14}, 1460 ${90 + i * 11}`} />
      ))}
    </g>
  </svg>
);

export function Login({ onEnter, onInstall, initialInstitution }: LoginProps) {
  const id = useId();
  const submit = useRef<HTMLButtonElement>(null);
  const emailInput = useRef<HTMLInputElement>(null);
  const passwordInput = useRef<HTMLInputElement>(null);
  const [institutionId, setInstitutionId] = useState<InstitutionId>(initialInstitution ?? institutions[0].id);
  const [profileName, setProfileName] = useState<string>(DEMO_ROLES[0]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [credentialsLoaded, setCredentialsLoaded] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<DemoCredentialErrors>({});
  const account = demoAccountForRole(profileName, institutionId);

  function clearFeedback() {
    setError('');
    setFieldErrors({});
    setCredentialsLoaded(false);
  }

  function chooseDemo(role: string, administration: InstitutionId) {
    const selected = demoAccountForRole(role, administration);
    if (!selected) return;
    setProfileName(selected.role);
    setInstitutionId(selected.institutionId);
    setEmail(selected.email);
    setPassword('');
    setPasswordVisible(false);
    clearFeedback();
  }

  function fillDemo() {
    if (!account) return;
    clearFeedback();
    setEmail(account.email);
    setPassword(account.password);
    setPasswordVisible(false);
    setCredentialsLoaded(true);
    // Avoid covering the submit button with a virtual keyboard on touch screens.
    if (window.matchMedia('(pointer: coarse)').matches) {
      submit.current?.focus();
    } else {
      emailInput.current?.focus({ preventScroll: true });
    }
  }

  function enter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateDemoCredentials({ email, password });
    if (!result.ok) {
      setFieldErrors(result.errors);
      setError(result.message);
      const first = result.errors.email ? emailInput : passwordInput;
      requestAnimationFrame(() => {
        first.current?.focus({ preventScroll: true });
        first.current?.scrollIntoView({ block: 'center' });
      });
      return;
    }
    clearFeedback();
    setPassword('');
    setPasswordVisible(false);
    onEnter(result.role, result.institutionId);
  }

  return (
    <div className="login-page sigcp-login">
      <div aria-hidden="true" className="sigcp-scenery">{engraving}</div>
      <main className="login-main" aria-labelledby="login-title">
        <section className="login-access-inner" aria-labelledby="login-title">
          <span aria-hidden="true" className="rdc-watermark rdc-login-watermark" />
          <header className="sigcp-masthead">
            <img src="/SIGCP/brand/emblem-presidence.jpg" width="70" height="70" alt="Emblème fourni de la Présidence de la République démocratique du Congo" />
            <div>
              <h1 id="login-title">SIGCP<span className="sr-only"> · Connexion</span></h1>
              <p>Système intégré de gestion des courriers présidentiels</p>
            </div>
          </header>

          {initialInstitution && <p className="switch-context" role="status">Sélection pour la démonstration · <strong>{institutions.find(item => item.id === institutionId)?.name}</strong></p>}
          <form className="login-form" onSubmit={enter} noValidate autoComplete="off">
            <div className="sigcp-field">
              <label htmlFor={id + '-email'}>Adresse e-mail<span className="sr-only"> de démonstration</span></label>
              <div className="login-field-wrap" data-invalid={Boolean(fieldErrors.email)}>
                <Mail size={20} aria-hidden="true" />
                <input
                  ref={emailInput} id={id + '-email'} type="email" name="demo-email" data-testid="demo-login-email"
                  inputMode="email" value={email} placeholder={account?.email} maxLength={MAX_DEMO_EMAIL_LENGTH}
                  autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} required
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={id + '-hint' + (fieldErrors.email ? ' ' + id + '-email-error' : '')}
                  onChange={event => { setEmail(event.target.value); clearFeedback(); }}
                />
              </div>
              {fieldErrors.email && <p className="login-field-error" id={id + '-email-error'}>{fieldErrors.email}</p>}
            </div>
            <div className="sigcp-field">
              <label htmlFor={id + '-password'}>Mot de passe<span className="sr-only"> de démonstration</span></label>
              <div className="login-field-wrap" data-invalid={Boolean(fieldErrors.password)}>
                <LockKeyhole size={20} aria-hidden="true" />
                <input
                  ref={passwordInput} id={id + '-password'} type={passwordVisible ? 'text' : 'password'}
                  name="demo-password" data-testid="demo-login-password" value={password}
                  maxLength={MAX_DEMO_PASSWORD_LENGTH} placeholder="Mot de passe fictif"
                  autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} required
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={id + '-hint' + (fieldErrors.password ? ' ' + id + '-password-error' : '')}
                  onChange={event => { setPassword(event.target.value); clearFeedback(); }}
                />
                <button type="button" className="login-password-toggle" aria-pressed={passwordVisible}
                  aria-label={passwordVisible ? 'Masquer le mot de passe de démonstration' : 'Afficher le mot de passe de démonstration'}
                  onClick={() => setPasswordVisible(value => !value)}>
                  {passwordVisible ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
                </button>
              </div>
              {fieldErrors.password && <p className="login-field-error" id={id + '-password-error'}>{fieldErrors.password}</p>}
            </div>
            {error && <p role="alert" className="login-error">{error}</p>}
            <button ref={submit} type="submit" className="login-enter">Ouvrir la démonstration <ArrowRight size={19} aria-hidden="true" /></button>
            <p id={id + '-hint'} className="sigcp-hint">Utilisez uniquement les identifiants fictifs fournis.</p>
          </form>

          <section className="sigcp-demo" aria-labelledby={id + '-demo'}>
            <div className="sigcp-demo-heading">
              <h2 id={id + '-demo'}>Compte de démonstration</h2>
              <button type="button" onClick={() => setShowHelp(true)} aria-haspopup="dialog">
                <CircleHelp size={16} aria-hidden="true" /> Aide
              </button>
            </div>
            <label className="sigcp-choice">
              <span>Administration<span className="sr-only"> de démonstration</span></span>
              <span className="sigcp-select">
                <select data-testid="demo-login-institution" value={institutionId} onChange={event => {
                  const next = institutions.find(item => item.id === event.target.value);
                  if (next) chooseDemo(profileName, next.id);
                }}>
                  {institutions.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </span>
            </label>
            <label className="sigcp-choice">
              <span>Profil<span className="sr-only"> de démonstration</span></span>
              <span className="sigcp-select">
                <select value={profileName} onChange={event => chooseDemo(event.target.value, institutionId)}>
                  {DEMO_ROLES.map(role => <option key={role} value={role}>{role}</option>)}
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </span>
            </label>
            <button type="button" className="secondary login-fill-demo" onClick={fillDemo}>
              {credentialsLoaded ? <Check size={17} aria-hidden="true" /> : <KeyRound size={17} aria-hidden="true" />}
              Utiliser les identifiants de démonstration
            </button>
            <p className="sr-only" role="status">{credentialsLoaded ? 'Identifiants de démonstration renseignés.' : ''}</p>
          </section>
        </section>
        <div className="sigcp-resources">
          <PresentationDownload />
          {onInstall && <button type="button" className="login-install" onClick={onInstall}>
            <Download size={16} aria-hidden="true" /> Installer l’application
          </button>}
        </div>
      </main>
      <footer className="login-footer">SIGCP · Version {APP_VERSION} · République démocratique du Congo</footer>
      {showHelp && <Modal title="Accès à la démonstration" onClose={() => setShowHelp(false)}>
        <div className="sigcp-help">
          <p>Choisissez une administration et un profil, puis cliquez sur « Utiliser les identifiants de démonstration ». Vous pouvez aussi saisir directement ces deux valeurs.</p>
          <dl>
            <dt>Adresse e-mail</dt><dd>{account?.email}</dd>
            <dt>Mot de passe public</dt><dd>{account?.password}</dd>
          </dl>
          <p>Chaque administration dispose de son propre registre fictif sur ce navigateur. Les comptes sont publics. N’utilisez aucune donnée réelle.</p>
          <p>Conception · LOKALA LOMBOTO Jonathan</p>
          <button type="button" className="primary" onClick={() => setShowHelp(false)}>Revenir à la connexion</button>
        </div>
      </Modal>}
    </div>
  );
}

export default Login;
