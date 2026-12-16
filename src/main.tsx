import {useEffect,useMemo,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {createPortal} from 'react-dom';
import {LayoutDashboard,Inbox,Send,GitBranch,CheckCheck,FolderOpen,ShieldCheck,Settings,Search,Plus,Bell,ChevronRight,Clock3,X,Download,Menu,Sun,Moon,RotateCcw,Check,Activity,SlidersHorizontal,LayoutGrid,List,CalendarDays,MoreHorizontal,Globe2,PanelLeftClose,PanelLeftOpen,ChartNoAxesCombined,BookOpen,Eye,UserRound,TriangleAlert,LogOut,WifiOff} from 'lucide-react';
import {institutionFor,type InstitutionId,stages,priorities,services,today,shiftDate,prepareReplyInput,transitionMail,filterMail,paginate,getStats,isOverdue,exportCsv,type Mail,type MailInput,type MailFilters,type MailStatus} from './domain.ts';
import {ArrowLeftRight} from 'lucide-react';
import {useRegistry} from './useRegistry';
import {clearInstitutionDrafts} from './draft.ts';
import {acceptDelivery, type Incoming} from './inbox.ts';
import {IncomingAlert, WorkspacePicker, useDeliveries} from './WorkspaceTools';
import {Modal,Empty,Status,Priority,Notice,formatDate,formatTime,download,Toast} from './ui';
import {Register,Pagination} from './Register';import {MailDetail,SettingsPage,Help} from './Detail';import {CreateForm} from './CreateForm';import {Dashboard,Analytics} from './Insights';import {Network} from './Network';
import './style.css';
import {Login} from './Login';
import {GlobalSearch} from './GlobalSearch';
import {PresentationDownload} from './PresentationDownload';
import {ButtonEffects} from './ButtonEffects';
import {MotionExperience} from './MotionExperience';
import {APP_VERSION} from './version';
import {InstallPrompt} from './InstallPrompt';
import {registerPwa,requestPwaInstall} from './pwa';
import {readDemoSession,startDemoSession,closeDemoSession,type DemoRole} from './demo-session';
import './branding.css';
import './scrollbars.css';
import './responsive.css';
import './interactions.css';
import './theme.css';
import './typography.css';
import './correspondence.css';
import './watermarks.css';
import './motion.css';
function applyTheme(dark:boolean){document.documentElement.dataset.theme=dark?'dark':'light';document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#1b232b':'#e7e9eb')}

const NAV=[{id:'dashboard',name:'Vue d’ensemble',icon:LayoutDashboard,group:'PILOTAGE'},{id:'entrant',name:'Courriers entrants',icon:Inbox},{id:'sortant',name:'Courriers sortants',icon:Send},{id:'workflow',name:'Circuits de traitement',icon:GitBranch},{id:'validation',name:'Centre de validation',icon:CheckCheck},{id:'documents',name:'Documents & archives',icon:FolderOpen},{id:'analytics',name:'Synthèses & statistiques',icon:ChartNoAxesCombined},{id:'institutions',name:'Réseau institutionnel',icon:Globe2,group:'GOUVERNANCE'},{id:'audit',name:'Journal d’activité',icon:ShieldCheck},{id:'settings',name:'Paramètres du pilote',icon:Settings}];
type Journal={date:string;label:string};
function readSidebarCollapsed(){try{const preference=localStorage.getItem('imperium-sidebar-collapsed');return preference===null?window.matchMedia('(min-width:761px) and (max-width:1180px)').matches:preference==='1'}catch{return window.matchMedia('(min-width:761px) and (max-width:1180px)').matches}}
function currentPage(){const route=location.hash.slice(2).split('?')[0];return NAV.some(n=>n.id===route)?route:'dashboard'}
function App({institutionId,demoRole,onLogout,onEditingChange,installHostRef}:{institutionId:InstitutionId;demoRole:DemoRole;onLogout:(next?:InstitutionId)=>void;onEditingChange:(editing:boolean)=>void;installHostRef:(node:HTMLDivElement|null)=>void}){
 const owner = institutionFor(institutionId);
 const [detailEditing,setDetailEditing]=useState(false);
 const {items,storageError,commitItems,resetItems,beginReset,syncMessage}=useRegistry(institutionId);
 const [choosing,setChoosing]=useState(false);
 const {incoming,revision}=useDeliveries(institutionId,items);
 function requestReset(){beginReset();setReset(true)}
 function switchSpace(){setProfile(false);setMobile(false);setNotification(false);setChoosing(true)}
 const [page,setPage]=useState(currentPage);const [filters,setFilters]=useState<MailFilters>({});const [pageNum,setPageNum]=useState(1);const [advanced,setAdvanced]=useState(false);const [layout,setLayout]=useState<'list'|'board'>('board');const [selectedId,setSelectedId]=useState<string|null>(null);const [creating,setCreating]=useState<Partial<MailInput>|null>(null);const [toast,setToast]=useState('');const toastTimer=useRef<ReturnType<typeof setTimeout>|null>(null);const [dark,setDark]=useState(()=>{try{return localStorage.getItem('imperium-theme')==='dark'}catch{return false}});const [collapsed,setCollapsed]=useState(readSidebarCollapsed);const [online,setOnline]=useState(navigator.onLine);const [mobile,setMobile]=useState(false);const [notification,setNotification]=useState(false);const [reset,setReset]=useState(false);const [journal,setJournal]=useState<Journal[]>([]);const [archiveOnly,setArchiveOnly]=useState(false);const [period,setPeriod]=useState('30');const [help,setHelp]=useState(false);const [searchOpen,setSearchOpen]=useState(false);const [profile,setProfile]=useState(false);const [networkKey,setNetworkKey]=useState(0);const pendingRoute=useRef<string|null>(null);const headingRef=useRef<HTMLHeadingElement>(null);
 const demoActor=demoRole==='Agent pilote'?`Agent pilote ${owner.code.slice(-1)}`:demoRole;const demoInitials=demoRole==='Autorité de validation'?'AV':demoRole==='Responsable du courrier'?'RC':'AP';
 const stats=useMemo(()=>getStats(items),[items]);const selected=items.find(m=>m.id===selectedId);const title=NAV.find(n=>n.id===page)!.name;
 const cleanFilters={...filters,...(page==='entrant'||page==='sortant'?{kind:page as 'entrant'|'sortant'}:{}),...(page==='validation'?{status:'En validation' as const}:{}),...(page==='documents'&&archiveOnly?{status:'Archivé' as const}:{})};
 const rows=useMemo(()=>filterMail(items,cleanFilters),[items,JSON.stringify(cleanFilters)]);const paged=paginate(rows,pageNum,8);
 function tell(message:string){if(toastTimer.current)clearTimeout(toastTimer.current);setToast(message);toastTimer.current=setTimeout(()=>setToast(''),5000)}
 function commit(next:Mail[],label:string){
  if(!commitItems(next))return false;
  setJournal(j=>[{date:new Date().toISOString(),label},...j]);
  return true;
 }
 function receive(delivery:Incoming) {
  if(storageError)return false;
  const result=acceptDelivery(institutionId,items,delivery,demoActor);
  if(!result.ok){tell(result.error);return false}
  const mail=result.value;
  if(!commit([mail,...items],`Réception de ${delivery.mailRef} · ${mail.ref}`))return false;
  openMail(mail);tell('Le courrier figure maintenant dans vos courriers entrants.');return true;
 }
 function focusPageHeading(){
  const previous=document.activeElement;
  requestAnimationFrame(()=>{
   const active=document.activeElement;
   const removedTrigger=previous!==null&&!previous.isConnected&&active===document.body;
   if(document.querySelector('dialog[open]')||(active!==previous&&!removedTrigger))return;
   headingRef.current?.focus({preventScroll:true});window.scrollTo(0,0);
  });
 }
 function go(id:string,preset:MailFilters={}){
  if(!NAV.some(n=>n.id===id))return;
  if(id==='documents')setArchiveOnly(preset.status==='Archivé');
  const nextHash=`#/${id}`;
  if(location.hash!==nextHash){pendingRoute.current=id;location.hash=nextHash}
  setPage(id);setFilters(preset);setPageNum(1);setMobile(false);setNotification(false);focusPageHeading();
 }
 function updateFilter(next:Partial<MailFilters>){setFilters(f=>({...f,...next}));setPageNum(1)}
 function openMail(m:Mail){setSelectedId(m.id)}
 function startReply(mail:Mail){if(storageError){tell('Réinitialisez le registre local avant de préparer une réponse.');return}const result=prepareReplyInput(mail.id,items);if(!result.ok){tell(result.error);return}setSelectedId(null);setCreating(result.value)}
 function openSearch(){if(document.querySelector('dialog[open]'))return;setSearchOpen(true);setMobile(false);setNotification(false)}
 function advance(target:MailStatus,reason:string){if(!selected)return;const result=transitionMail(selected,target,demoActor,new Date(),reason);if(!result.ok){tell(result.error);return}if(commit(items.map(m=>m.id===selected.id?result.value:m),`${selected.ref} · ${target}`))tell(`Courrier mis à jour : ${target}`)}
 useEffect(()=>{
  const listener=()=>{
   const route=currentPage();const intended=pendingRoute.current;pendingRoute.current=null;
   if(intended===route)return;
   setPage(route);setFilters({});setPageNum(1);setMobile(false);focusPageHeading();
  };
  window.addEventListener('hashchange',listener);
  return()=>window.removeEventListener('hashchange',listener);
 },[]);
 useEffect(()=>{document.title=`${title} · ${owner.code} · SIGCP`;},[title,owner.code]);
 useEffect(()=>{onEditingChange(Boolean(creating)||detailEditing);return()=>onEditingChange(false)},[creating,detailEditing,onEditingChange]);
 useEffect(()=>{const media=window.matchMedia('(min-width:761px) and (max-width:1180px)');const adapt=()=>{try{if(localStorage.getItem('imperium-sidebar-collapsed')!==null)return}catch{}setCollapsed(media.matches)};media.addEventListener('change',adapt);return()=>media.removeEventListener('change',adapt)},[]);
 useEffect(()=>{const update=()=>setOnline(navigator.onLine);window.addEventListener('online',update);window.addEventListener('offline',update);return()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update)}},[]);
 useEffect(()=>{try{localStorage.setItem('imperium-theme',dark?'dark':'light')}catch{}applyTheme(dark)},[dark]);
 useEffect(()=>{const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape'){setMobile(false);setNotification(false)}if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();openSearch()}};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey)},[]);
 useEffect(()=>{document.body.style.overflow=mobile?'hidden':'';if(!mobile)return()=>{document.body.style.overflow=''};const menu=document.querySelector<HTMLElement>('.sidebar');menu?.querySelector<HTMLButtonElement>('.close-mobile')?.focus();const trap=(event:KeyboardEvent)=>{if(event.key!=='Tab'||!menu)return;const targets=Array.from(menu.querySelectorAll<HTMLElement>('a,button')).filter(el=>el.offsetParent!==null);const first=targets[0],last=targets.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}};window.addEventListener('keydown',trap);return()=>{document.body.style.overflow='';window.removeEventListener('keydown',trap);document.querySelector<HTMLButtonElement>('.mobile-toggle')?.focus()}},[mobile]);
 function toggleSidebar(){const next=!collapsed;setCollapsed(next);try{localStorage.setItem('imperium-sidebar-collapsed',next?'1':'0')}catch{}}
 function exportRows(){download(exportCsv(rows),'SIGCP-registre-demo.csv','text/csv;charset=utf-8');tell(`${rows.length} correspondances exportées selon les filtres actifs`)}
 const activeFilters=Object.entries(filters).filter(([k,v])=>v&&k!=='sortBy'&&k!=='sortDirection'&&k!=='query').length;
 return <div data-page={page} data-institution={institutionId} className={`app ${collapsed?'is-collapsed':''} ${mobile?'mobile-open':''}`}><div className="national-strip" aria-hidden="true"/><a href="#main-content" className="skip" onClick={event=>{event.preventDefault();document.getElementById('main-content')?.focus()}}>Aller au contenu principal</a>
 {mobile&&<button className="mobile-backdrop" aria-label="Fermer le menu" onClick={()=>setMobile(false)}/>}
 <aside className="sidebar" aria-label="Navigation principale"><div className="brand"><img className="brand-emblem" src="/SIGCP/brand/emblem-presidence.jpg" width={48} height={48} alt="Emblème de la Présidence de la République démocratique du Congo"/><div className="brand-word"><strong>SIGCP</strong><small>L’INFORMATION AU SERVICE DE L’ÉTAT</small></div><button className="icon-button close-mobile" aria-label="Fermer le menu" onClick={()=>setMobile(false)}><X size={20}/></button></div><button type="button" className="institution-switch switch-launch" aria-haspopup="dialog" onClick={switchSpace}><span className="sr-only">Changer d’administration · </span><span className="institution-mini" aria-hidden="true"><Globe2 size={20}/></span><span className="switch-text"><span>ADMINISTRATION ACTIVE</span><strong>{owner.name}</strong><small>{owner.code} · Démonstration</small></span><ArrowLeftRight className="switch-symbol" size={15} aria-hidden="true"/></button><nav>{NAV.map(n=><div key={n.id}>{n.group&&<div className="nav-label">{n.group}</div>}<a href={`#/${n.id}`} className={`nav-item ${page===n.id?'active':''}`} aria-current={page===n.id?'page':undefined} title={collapsed?n.name:undefined} onClick={e=>{e.preventDefault();go(n.id)}}><n.icon size={19}/><span>{n.name}</span>{n.id==='entrant'&&<b>{stats.incoming}</b>}{n.id==='validation'&&stats.pendingValidation>0&&<i>{stats.pendingValidation}</i>}</a></div>)}</nav><div className="sidebar-spacer"/><PresentationDownload variant="sidebar"/><button className="guide-link" title={collapsed?'Guide de la démonstration':undefined} onClick={()=>setHelp(true)}><BookOpen size={18}/><span>Guide de la démonstration</span></button><div className="sidebar-status"><span className="status-dot"/><span>Données synthétiques · Version {APP_VERSION}</span></div><button className="profile" title={collapsed?'Profil de démonstration':undefined} onClick={()=>setProfile(true)}><span className="avatar"><span className="sr-only">Ouvrir le profil de démonstration </span>{demoInitials}</span><span><strong>{demoActor}</strong><small>{demoRole} · Démonstration</small></span><MoreHorizontal size={18}/></button></aside>
 <div className="workspace" inert={mobile}><header className="topbar"><div className="breadcrumbs"><button className="icon-button desktop-toggle" aria-label={collapsed?'Développer le menu':'Réduire le menu'} onClick={toggleSidebar}>{collapsed?<PanelLeftOpen size={20}/>:<PanelLeftClose size={20}/>}</button><button className="icon-button mobile-toggle" aria-label="Ouvrir le menu" aria-expanded={mobile} onClick={()=>setMobile(true)}><Menu size={22}/></button><span>{owner.code}</span><ChevronRight size={14}/><strong>{title}</strong></div><div className="top-actions"><PresentationDownload variant="toolbar"/><button className="icon-button global-search-trigger" type="button" aria-label="Ouvrir la recherche globale" title="Recherche globale · Ctrl K" onClick={openSearch}><Search size={20}/></button><div className="install-toolbar-host" ref={installHostRef}/>{!online&&<span className="offline-badge"><WifiOff size={14}/>Hors connexion</span>}<span className="top-date"><CalendarDays size={15}/>{formatDate(today(),true)}</span><button className="icon-button" aria-label={dark?'Activer le mode clair':'Activer le mode sombre'} onClick={()=>setDark(!dark)}>{dark?<Sun size={19}/>:<Moon size={19}/>}</button><button className="icon-button notification-button" aria-label="Ouvrir les notifications" aria-expanded={notification} onClick={()=>setNotification(!notification)}><Bell size={20}/>{(stats.pendingValidation>0||incoming.length>0)&&<i/>}</button><button className="avatar" onClick={()=>setProfile(true)}><span className="sr-only">Ouvrir le profil pilote </span>{demoInitials}</button></div></header>
 <div className="demo-ribbon"><span><span className="status-dot"/> DÉMONSTRATION INTERACTIVE</span><p>Proposition technique non homologuée · Informations exclusivement fictives</p><button onClick={()=>setHelp(true)}>À propos du pilote</button></div>
 <main id="main-content" data-motion-route={page} tabIndex={-1}><div className="page-heading"><div><div className="eyebrow">SIGCP <span>/</span> {owner.name}</div><h1 ref={headingRef} tabIndex={-1}>{title}<span className="heading-dot">.</span></h1><p>{page==='dashboard'?'L’essentiel de vos correspondances. La maîtrise de chaque étape.':page==='workflow'?'Une lecture claire des dossiers, de la réception à leur archivage.':page==='institutions'?'Transmettez un courrier validé ou enregistrez les envois reçus dans ce navigateur.':page==='analytics'?'Des indicateurs calculés à partir des correspondances de votre administration.':'Un espace de travail conçu pour suivre et coordonner les correspondances.'}</p></div><div className="heading-actions"><button className="secondary icon-only-mobile" onClick={()=>{download(exportCsv(items),'SIGCP-synthese-demo.csv','text/csv;charset=utf-8');tell('Registre complet exporté')}}><Download size={17}/><span>Exporter</span></button><button className="primary" disabled={Boolean(storageError)} onClick={()=>setCreating({kind:page==='sortant'?'sortant':'entrant'})}><Plus size={18}/><span>Nouveau courrier</span></button></div></div>
 {syncMessage&&<div className="registry-update" role="status">{syncMessage}</div>}
 {page==='dashboard'&&<IncomingAlert count={incoming.length} onOpen={()=>go('institutions')}/>}
 {storageError&&<div role="alert" className="storage-alert"><TriangleAlert size={20}/><p>{storageError} Le jeu fictif est affiché sans écraser vos données.</p><button className="text-button" onClick={requestReset}>Réinitialiser</button></div>}
 {page==='dashboard'&&<Dashboard items={items} onNavigate={go} onOpen={openMail}/>}
 {['entrant','sortant','workflow','validation','documents'].includes(page)&&<><div className="workspace-toolbar">{page==='documents'?<div className="segmented"><button aria-pressed={!archiveOnly} className={!archiveOnly?'selected':''} onClick={()=>{setArchiveOnly(false);setPageNum(1)}}><FolderOpen size={16}/>Tous les dossiers</button><button aria-pressed={archiveOnly} className={archiveOnly?'selected':''} onClick={()=>{setArchiveOnly(true);setPageNum(1)}}>Archives <b>{stats.archived}</b></button></div>:<div className="register-summary"><span className="count-large">{rows.length}</span><span>correspondances {page==='validation'?'à examiner':'dans cette vue'}</span></div>}<div className="toolbar-right">{page==='workflow'&&<div className="segmented"><button aria-pressed={layout==='board'} className={layout==='board'?'selected':''} onClick={()=>setLayout('board')} aria-label="Afficher en tableau de suivi"><LayoutGrid size={17}/></button><button aria-pressed={layout==='list'} className={layout==='list'?'selected':''} onClick={()=>setLayout('list')} aria-label="Afficher en liste"><List size={17}/></button></div>}<button className="secondary" onClick={exportRows}><Download size={17}/>Exporter la vue</button></div></div>
 <section className="filter-panel"><div className="filter-main"><label className="search-field"><Search size={19}/><input id="global-search" aria-label="Rechercher dans le registre" placeholder="Objet, référence, expéditeur, destinataire…" value={filters.query||''} onChange={e=>updateFilter({query:e.target.value})}/><kbd>Ctrl K</kbd></label><select aria-label="Filtrer par statut" value={filters.status||''} onChange={e=>updateFilter({status:e.target.value as MailStatus|''})}><option value="">Tous les statuts</option>{stages.map(s=><option key={s}>{s}</option>)}</select><button className={`secondary filter-button ${advanced?'is-active':''}`} aria-expanded={advanced} onClick={()=>setAdvanced(!advanced)}><SlidersHorizontal size={17}/>Filtres{activeFilters>0&&<b>{activeFilters}</b>}</button></div>{advanced&&<div className="advanced-filters"><label>Priorité<select value={filters.priority||''} onChange={e=>updateFilter({priority:e.target.value as MailFilters['priority']})}><option value="">Toutes les priorités</option>{priorities.map(p=><option key={p}>{p}</option>)}</select></label><label>Service<select value={filters.service||''} onChange={e=>updateFilter({service:e.target.value})}><option value="">Tous les services</option>{services.map(s=><option key={s}>{s}</option>)}</select></label><label>Depuis le<input type="date" value={filters.dateFrom||''} onChange={e=>updateFilter({dateFrom:e.target.value})}/></label><label>Jusqu’au<input type="date" value={filters.dateTo||''} onChange={e=>updateFilter({dateTo:e.target.value})}/></label><label className="check-label"><input type="checkbox" checked={!!filters.onlyOverdue} onChange={e=>updateFilter({onlyOverdue:e.target.checked})}/>Échéances dépassées</label></div>}{(activeFilters>0||filters.query)&&<div className="filter-result"><span>{rows.length} résultat(s) pour vos critères</span><button className="text-button" onClick={()=>{setFilters({});setPageNum(1)}}><X size={14}/>Effacer les filtres</button></div>}</section>
 {page==='workflow'&&layout==='board'?<div className="kanban" aria-label="Circuits de traitement">{stages.map(status=>{const list=rows.filter(m=>m.status===status);return <section className="kanban-column" key={status}><div className="kanban-head"><Status value={status}/><b>{list.length}</b></div>{list.map(m=><button className="kanban-card" key={m.id} onClick={()=>openMail(m)}><div><span className="reference">{m.ref}</span><MoreHorizontal size={17}/></div><h3>{m.subject}</h3><p>{m.sender}</p><Priority value={m.priority}/><div className={`card-due ${isOverdue(m)?'overdue':''}`}><Clock3 size={14}/>{formatDate(m.dueDate)}<span className="avatar tiny">{m.assignee.slice(-1)}</span></div></button>)}{list.length===0&&<p className="column-empty">Aucun dossier à cette étape</p>}</section>})}</div>:page==='validation'?<div className="validation-grid">{rows.length===0?<Empty title="Aucun dossier en attente" description="Les dossiers en cours de validation apparaîtront ici."/>:rows.map(m=><article className="panel validation-card" key={m.id}><div className="validation-top"><span className="reference">{m.ref}</span><Priority value={m.priority}/></div><h2>{m.subject}</h2><p>{m.sender}</p><div className="validation-meta"><span><UserRound size={15}/>{m.assignee}</span><span><Clock3 size={15}/>Échéance : {formatDate(m.dueDate)}</span></div><div className="validation-actions"><span className="subtle-chip">Circuit simulé</span><button className="primary" onClick={()=>openMail(m)}><Eye size={17}/>Examiner le dossier</button></div></article>)}</div>:<Register rows={paged.items} title={page==='documents'?'Registre documentaire':'Registre des correspondances'} subtitle={page==='documents'?'Fiches descriptives fictives · aucun fichier institutionnel hébergé':`${rows.length} dossiers · références de démonstration`} onOpen={openMail} sort={()=>updateFilter({sortBy:'dueDate',sortDirection:filters.sortDirection==='asc'?'desc':'asc'})} footer={<Pagination {...paged} onChange={setPageNum}/>}/>}</>}
 {page==='analytics'&&<><div className="analytics-toolbar"><div className="segmented">{[['7','7 derniers jours'],['30','30 derniers jours'],['all','Tout le registre']].map(([v,label])=><button key={v} aria-pressed={period===v} className={period===v?'selected':''} onClick={()=>setPeriod(v)}>{label}</button>)}</div><span className="secondary-note">Calcul à partir des dossiers de votre administration</span></div><Analytics items={items.filter(m=>period==='all'||m.date>=shiftDate(today(),-Number(period)+1))} onService={service=>go('workflow',{service})}/></>}
 {page==='institutions'&&<Network key={networkKey} incoming={incoming} revision={revision} onAccept={receive} institutionId={institutionId} items={items} readOnly={Boolean(storageError)} onCreate={i=>setCreating({kind:'sortant',recipient:i.name,institutionId,sender:owner.name})} onOpen={openMail} notify={tell}/>}
 {page==='audit'&&<section className="panel"><div className="panel-heading"><div><h2>Activité de cette session</h2><p>Journal indicatif local · sans valeur de preuve institutionnelle</p></div><span className="subtle-chip">{journal.length} événements</span></div><Notice>Cette vue décrit les actions de votre session. Le journal serveur durable et protégé sera développé sur l’infrastructure cible.</Notice>{journal.length?journal.map((j,i)=><div className="journal-row" key={i}><div className="metric-icon blue"><Activity size={18}/></div><div><strong>{j.label}</strong><small>{demoActor} · {formatTime(j.date)}</small></div><span className="subtle-chip">Local</span></div>):<Empty title="Votre journal commence ici" description="L’enregistrement et l’évolution des courriers alimentent ce journal de session." action={<button className="primary" disabled={Boolean(storageError)} onClick={()=>setCreating({})}><Plus size={17}/>Créer un courrier fictif</button>}/>}</section>}
 {page==='settings'&&<SettingsPage dark={dark} toggle={()=>setDark(!dark)} reset={requestReset} items={items}/>}
 <footer><span><span className="footer-mark">S</span>SIGCP <span className="footer-separator">/</span> L’information au service de l’État.</span><span>Initiateur et concepteur : <strong>LOKALA LOMBOTO Jonathan</strong></span></footer>
 </main><nav className="mobile-workspace-nav" aria-label="Accès rapides">{[{id:'dashboard',label:'Accueil',icon:LayoutDashboard},{id:'entrant',label:'Courriers',icon:Inbox},{id:'validation',label:'Validation',icon:CheckCheck}].map(item=><button type="button" key={item.id} aria-current={page===item.id?'page':undefined} onClick={()=>go(item.id)}><item.icon size={20}/><span><span className="sr-only">Aller à </span>{item.label}</span>{item.id==='validation'&&stats.pendingValidation>0&&<b>{stats.pendingValidation}</b>}</button>)}<button type="button" aria-label="Menu — afficher toutes les rubriques" aria-expanded={mobile} onClick={()=>setMobile(true)}><Menu size={20}/><span>Menu</span></button></nav></div>
 {notification&&<div className="notification-panel"><span className="rdc-watermark rdc-window-watermark" aria-hidden="true"/><div className="notification-head"><h2>Votre espace, en bref</h2><button className="icon-button" aria-label="Fermer les notifications" onClick={()=>setNotification(false)}><X size={18}/></button></div><IncomingAlert count={incoming.length} onOpen={()=>go('institutions')}/><button onClick={()=>go('validation')}><CheckCheck size={20}/><span><strong>{stats.pendingValidation} dossiers à valider</strong><small>Prêts pour examen dans le pilote</small></span></button><button onClick={()=>go('workflow',{onlyOverdue:true})}><Clock3 size={20}/><span><strong>{stats.overdue} échéances dépassées</strong><small>Dossiers fictifs actifs</small></span></button><p>Indicateurs locaux, aucune notification institutionnelle réelle.</p></div>}
 {searchOpen&&<GlobalSearch items={items} onClose={()=>setSearchOpen(false)} onOpen={mail=>{setSearchOpen(false);openMail(mail)}}/>}
 {selected&&<MailDetail key={selected.id} onEditingChange={setDetailEditing} mail={selected} original={items.find(mail=>mail.id===selected.replyToId)} replies={items.filter(mail=>mail.replyToId===selected.id)} onReply={storageError?undefined:startReply} onOpenRelated={openMail} onClose={()=>setSelectedId(null)} onAdvance={advance}/>}
 {creating&&<CreateForm institutionId={institutionId} defaults={creating} existing={items} actor={demoActor} onClose={()=>setCreating(null)} onSave={m=>{if(commit([m,...items],`Création du courrier ${m.ref}`)){setCreating(null);openMail(m);tell('Le courrier fictif a été enregistré.');return true}return false}}/>}
 {reset&&<Modal title="Réinitialiser la démonstration ?" onClose={()=>setReset(false)}><p>Les dossiers et les échanges de <strong>{owner.name}</strong> seront remplacés par les exemples initiaux. Les brouillons de cette administration seront effacés dans cet onglet. Les autres administrations conservent leurs données.</p><div className="form-actions"><button className="secondary" onClick={()=>setReset(false)}>Annuler</button><button className="primary" onClick={()=>{setReset(false);if(!resetItems())return;const cleared=clearInstitutionDrafts(institutionId);setNetworkKey(k=>k+1);setJournal([{date:new Date().toISOString(),label:'Réinitialisation du jeu fictif'}]);tell(cleared?'Le registre de votre administration a été réinitialisé.':'Registre réinitialisé. Certains brouillons restent dans cet onglet.')}}><RotateCcw size={17}/>Réinitialiser les dossiers</button></div></Modal>}
 {help&&<Help onClose={()=>setHelp(false)}/>}
 {choosing&&<WorkspacePicker active={institutionId} onClose={()=>setChoosing(false)} onChoose={id=>{setChoosing(false);onLogout(id)}}/>}
 {profile&&<Modal title="Profil de démonstration" onClose={()=>setProfile(false)}><div className="profile-card"><div className="avatar large">{demoInitials}</div><h2>{demoActor}</h2><p>Session locale · {owner.name} · {owner.code}</p><span className="badge amber">Aucune authentification de production</span></div><Notice>Ce profil est fictif et n’accorde aucun droit institutionnel. L’identité OIDC, le MFA et les habilitations serveur seront intégrés à la plateforme cible.</Notice><div className="form-actions"><button type="button" className="primary" onClick={switchSpace}><ArrowLeftRight size={17}/>Changer d’administration</button><button className="secondary" onClick={()=>{setProfile(false);onLogout()}}><LogOut size={17}/>Fermer la session de démonstration</button></div></Modal>}{toast&&<Toast text={toast}/>}</div>
}

function DemoShell(){
 const [nextSpace,setNextSpace]=useState<InstitutionId>();
 const [session,setSession]=useState(()=>location.hash==='#/login'?null:readDemoSession());
 const [atLogin,setAtLogin]=useState(()=>location.hash==='#/login');
 const [editing,setEditing]=useState(false);
 const [installHost,setInstallHost]=useState<HTMLElement|null>(null);
 useEffect(()=>{const changed=()=>{
   const login=location.hash==='#/login';
   if(login){closeDemoSession();setSession(null);setEditing(false)}
   setAtLogin(login);
 };changed();window.addEventListener('hashchange',changed);try{applyTheme(localStorage.getItem('imperium-theme')==='dark')}catch{}return()=>window.removeEventListener('hashchange',changed)},[]);
 useEffect(()=>{if(!session||atLogin)document.title='Connexion · SIGCP';if(!session&&(!location.hash||location.hash==='#/')){history.replaceState(null,'','#/login');setAtLogin(true)}},[session,atLogin]);
 const entry=!session||atLogin;
 function enter(role:string, institutionId:InstitutionId){const next=startDemoSession(role,institutionId);setSession(next);setNextSpace(undefined);setAtLogin(false);window.scrollTo(0,0);const requested=location.hash.slice(2).split('?')[0];if(!NAV.some(n=>n.id===requested))location.hash=next.role==='Autorité de validation'?'/validation':'/dashboard';}
 function logout(next?:InstitutionId){setNextSpace(next);closeDemoSession();setSession(null);setEditing(false);setAtLogin(true);location.hash='/login';}
 return <><MotionExperience/><ButtonEffects/>{entry?<Login initialInstitution={nextSpace} onEnter={enter} onInstall={requestPwaInstall}/>:<App key={session.institutionId} institutionId={session.institutionId} demoRole={session.role} onLogout={logout} onEditingChange={setEditing} installHostRef={setInstallHost}/>}{!entry&&installHost?createPortal(<InstallPrompt compact className="toolbar-install-control" updateBlocked={editing}/>,installHost):<InstallPrompt compact className={'global-install-control '+(entry?'hide-login-install':'install-host-pending')} updateBlocked={editing}/>}</>;
}
try{applyTheme(localStorage.getItem('imperium-theme')==='dark')}catch{}
void registerPwa();
createRoot(document.getElementById('root')!).render(<DemoShell/>);




