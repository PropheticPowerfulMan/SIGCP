import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Download, ExternalLink, FileText, LoaderCircle, TriangleAlert } from 'lucide-react';
import './presentation.css';

export const PRESENTATION_URL = '/SIGCP/documents/IMPERIUM_RDC_Presentation.pdf';
export const PRESENTATION_FILENAME = 'IMPERIUM_RDC_Presentation.pdf';
type DownloadState = 'idle' | 'loading' | 'ready' | 'error';

/** Downloads the published public dossier, never a user's correspondence or export. */
export function PresentationDownload({ variant = 'card' }: { variant?: 'card' | 'toolbar' | 'sidebar' }) {
  const [state, setState] = useState<DownloadState>('idle');
  const mounted = useRef(true);
  const pending = useRef(false);
  const controller = useRef<AbortController | null>(null);
  const compact = variant === 'toolbar';
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; controller.current?.abort(); };
  }, []);

  async function prepareDownload() {
    if (pending.current) return;
    pending.current = true;
    setState('loading');
    const request = new AbortController();
    controller.current = request;
    const timeout = window.setTimeout(() => request.abort(), 90_000);
    try {
      const response = await fetch(PRESENTATION_URL, { signal: request.signal, credentials: 'omit' });
      if (response.status !== 200) throw new Error('PDF unavailable');
      const bytes = await response.arrayBuffer();
      if (bytes.byteLength > 25 * 1024 * 1024 || new TextDecoder().decode(bytes.slice(0, 5)) !== '%PDF-') throw new Error('Invalid PDF');
      if (!mounted.current) return;
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = PRESENTATION_FILENAME;
      document.body.appendChild(link);
      link.click();
      link.remove();
      // Leave time for mobile browsers to consume the file, then release its memory.
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
      setState('ready');
    } catch {
      if (mounted.current) setState('error');
    } finally {
      window.clearTimeout(timeout);
      pending.current = false;
      if (controller.current === request) controller.current = null;
    }
  }

  const label = state === 'loading' ? 'Préparation du PDF…' : 'Télécharger la présentation';
  const Icon = state === 'loading' ? LoaderCircle : state === 'error' ? TriangleAlert : state === 'ready' ? CheckCircle2 : compact ? FileText : Download;
  return <div className={'presentation-download-group presentation-' + variant} data-download-state={state}>
    <button className={'presentation-download presentation-download-' + variant} type="button" disabled={state === 'loading'} aria-busy={state === 'loading'} aria-label={variant === 'card' ? undefined : label} title={state === 'error' ? 'Le PDF n’a pas pu être chargé. Réessayez.' : compact || variant === 'sidebar' ? label : undefined} onClick={() => { void prepareDownload(); }}>
      <span className="presentation-download-icon"><Icon size={compact ? 19 : 21} className={state === 'loading' ? 'button-spinner' : undefined} aria-hidden="true" /></span>
      <span className="presentation-label"><strong>{label}</strong>{variant === 'card' && <small>Le projet en images · Dossier PDF illustré</small>}</span>
      {variant === 'card' && <span className="presentation-format" aria-hidden="true">PDF</span>}
    </button>
    {variant === 'card' && <div className="presentation-details"><span>Parcours métier, écrans et vision du projet.</span><a className="presentation-preview" href={PRESENTATION_URL} target="_blank" rel="noopener">Consulter le PDF <ExternalLink size={13} aria-hidden="true" /></a></div>}
    {state === 'ready' && <p className="presentation-feedback" role="status">PDF prêt. Votre navigateur prend en charge son enregistrement.</p>}
    {state === 'error' && <p className="presentation-feedback presentation-error" role="alert">Le PDF n’a pas pu être chargé. Réessayez ou <a href={PRESENTATION_URL} target="_blank" rel="noopener">ouvrez le document</a>.</p>}
  </div>;
}
