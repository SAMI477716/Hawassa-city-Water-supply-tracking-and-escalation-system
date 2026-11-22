import { createContext, FormEvent, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import {
  addEscalation, categories, createCase, DemoState, initialState, loadDemoState,
  Locale, resetDemoState, saveDemoState, WaterCase,
} from '@hawassa/demo-data';

const copy = {
  en: {
    navHome: 'Home', navServices: 'Services', navTrack: 'Track request', navCases: 'My requests', navInbox: 'Notifications',
    heroEyebrow: 'Hawassa citizen portal', heroTitle: 'Water services, without the wait.',
    heroBody: 'Apply for water services, report a problem, and follow your request — all in one place.',
    apply: 'Apply for water service', complaint: 'Submit a complaint', services: 'How can we help you?',
    servicesSub: 'Choose a service to start your application online.', steps: 'A simpler way to access water services',
    account: 'Create your account', describe: 'Tell us what you need', progress: 'Track your progress',
    signIn: 'Sign in', dashboard: 'Dashboard', welcome: 'Welcome back, Hana',
    recent: 'Recent requests', allCases: 'All requests', status: 'Status', property: 'Property', submitted: 'Submitted',
    newRequest: 'New service request', newComplaint: 'New complaint', details: 'Request details', description: 'Describe what you need',
    continue: 'Submit request', back: 'Back', confirmation: 'Request received', copyRef: 'Copy reference',
    selectProperty: 'Select a property', selectCategory: 'Select a category', timeline: 'Progress timeline', followUp: 'Request follow-up',
    properties: 'Your properties', settings: 'Settings', reset: 'Reset demo data', phoneTitle: 'Register with your phone',
    phoneBody: 'Telegram code registration is a technical proof. Use email if delivery is unavailable.',
  },
  am: {
    navHome: 'መነሻ', navServices: 'አገልግሎቶች', navTrack: 'ጥያቄ ይከታተሉ', navCases: 'የእኔ ጥያቄዎች', navInbox: 'ማሳወቂያዎች',
    heroEyebrow: 'የሀዋሳ ዜጎች ፖርታል', heroTitle: 'የውሃ አገልግሎት፣ ያለ ረጅም ጥበቃ።',
    heroBody: 'የውሃ አገልግሎት ይጠይቁ፣ ችግኝ ያሳውቁ እና ጥያቄዎን በአንድ ቦታ ይከታተሉ።',
    apply: 'የውሃ አገልግሎት ይጠይቁ', complaint: 'ቅሬታ ያቅርቡ', services: 'እንዴት ልንረዳዎ?',
    servicesSub: 'ማመልከቻዎን ለመጀመር አገልግሎት ይምረጡ።', steps: 'የውሃ አገልግሎት ቀላል ሆኗል',
    account: 'መለያዎን ይፍጠሩ', describe: 'ፍላጎትዎን ይንገሩን', progress: 'ሂደቱን ይከታተሉ',
    signIn: 'ይግቡ', dashboard: 'ዳሽቦርድ', welcome: 'እንኳን ደህና መጡ፣ ሀና',
    recent: 'የቅርብ ጊዜ ጥያቄዎች', allCases: 'ሁሉም ጥያቄዎች', status: 'ሁኔታ', property: 'ንብረት', submitted: 'የቀረበበት ቀን',
    newRequest: 'አዲስ የአገልግሎት ጥያቄ', newComplaint: 'አዲስ ቅሬታ', details: 'የጥያቄ ዝርዝር', description: 'ፍላጎትዎን ይግለጹ',
    continue: 'ጥያቄ ያቅርቡ', back: 'ተመለስ', confirmation: 'ጥያቄው ደርሷል', copyRef: 'ማጣቀሻ ቅዳ',
    selectProperty: 'ንብረት ይምረጡ', selectCategory: 'ምድብ ይምረጡ', timeline: 'የሂደት ታሪክ', followUp: 'ክትትል ይጠይቁ',
    properties: 'የእርስዎ ንብረቶች', settings: 'ቅንብሮች', reset: 'የሙከራ ውሂብ ዳግም አስጀምር', phoneTitle: 'በስልክ ይመዝገቡ',
    phoneBody: 'የቴሌግራም ኮድ ምዝገባ የቴክኒክ ሙከራ ነው። መልእክቱ ካልደረሰ ኢሜይል ይጠቀሙ።',
  },
  sid: {
    navHome: 'Umi', navServices: 'Owaante', navTrack: 'Gaaffo hordofi', navCases: 'Gaaffo kiiro', navInbox: 'Haaro meymaasa',
    heroEyebrow: 'Hawaasa dagate portal', heroTitle: 'Dancha owaante, seere agarte.',
    heroBody: 'Dancha owaante gaafadhu, daafo riporte assi, gaaffo kiiro mitto darga hordofi.',
    apply: 'Dancha owaante gaafadhu', complaint: 'Daafo shiqishshi', services: "Hiitto kaa kaa'lino?",
    servicesSub: 'Gaaffo kiiro hanafate owaante doori.', steps: 'Dancha owaante afate shota doogo',
    account: 'Maareekko kalaqi', describe: 'Hasatto ane noo yite', progress: 'Lonso hordofi',
    signIn: 'Eonni', dashboard: 'Gashshote xaa', welcome: 'Hana, keere daggito',
    recent: 'Mule gaaffuwa', allCases: 'Baala gaaffuwa', status: 'Ikkito', property: 'Uurrinsha', submitted: 'Shiqino barra',
    newRequest: 'Haaro owaante gaaffo', newComplaint: 'Haaro daafo', details: 'Gaaffote mashalaqqe', description: 'Hasatto xawisi',
    continue: 'Gaaffo shiqishshi', back: 'Galagali', confirmation: 'Gaaffo adhino', copyRef: 'Maallate hinkiili',
    selectProperty: 'Uurrinsha doori', selectCategory: 'Fuula doori', timeline: 'Lonsote taarike', followUp: 'Hordofate gaafadhu',
    properties: 'Uurrinshubba kiiro', settings: 'Qineesso', reset: 'Leellishshu daata galagali', phoneTitle: 'Bilbilenni borreessi',
    phoneBody: 'Telegram koodete borreesso tekinike leellishshaati. Sokkino hoogiro imeele horoonsiri.',
  },
} as const;

type AppContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Record<keyof typeof copy.en, string>;
  state: DemoState;
  setState: (next: DemoState) => void;
  signedIn: boolean;
  setSignedIn: (value: boolean) => void;
};

const AppContext = createContext<AppContextValue | null>(null);
const useApp = () => useContext(AppContext)!;

function Brand() {
  return <Link to="/" className="brand" aria-label="Hawassa Water home"><span className="drop">◒</span><span>HAWASSA WATER<small>Service request tracking system</small></span></Link>;
}

function LocaleSelect() {
  const { locale, setLocale } = useApp();
  return <label className="locale"><span className="sr-only">Language</span><select value={locale} onChange={(event) => setLocale(event.target.value as Locale)}><option value="en">English</option><option value="am">አማርኛ</option><option value="sid">Sidama</option></select></label>;
}

function PublicHeader() {
  const { t, signedIn } = useApp();
  return <><div className="service-strip"><div className="container"><span>Serving Hawassa with accountable water services.</span><LocaleSelect /></div></div><header className="public-header"><div className="container nav-row"><Brand /><nav aria-label="Main navigation"><NavLink to="/">{t.navHome}</NavLink><a href="/#services">{t.navServices}</a><NavLink to="/cases">{t.navTrack}</NavLink></nav><Link className="button small" to={signedIn ? '/home' : '/sign-in'}>{signedIn ? t.dashboard : t.signIn}</Link></div></header></>;
}

function PortalHeader() {
  const { t, signedIn, setSignedIn } = useApp();
  return <header className="portal-header"><div className="container nav-row"><Brand /><nav aria-label="Citizen navigation"><NavLink to="/home">{t.dashboard}</NavLink><NavLink to="/cases">{t.navCases}</NavLink><NavLink to="/properties">{t.property}</NavLink><NavLink to="/notifications">{t.navInbox}</NavLink></nav><LocaleSelect />{signedIn && <button className="avatar" onClick={() => setSignedIn(false)} title="Sign out">HT</button>}</div></header>;
}

function Layout({ children, portal = false }: { children: ReactNode; portal?: boolean }) {
  return <div className="app-shell">{portal ? <PortalHeader /> : <PublicHeader />}<main>{children}</main><footer><div className="container footer-grid"><Brand /><div><strong>Dato Odahe branch</strong><span>Monday–Friday · 8:30–17:30</span></div><div><strong>Demo release</strong><span>Synthetic records only</span></div></div></footer></div>;
}

function Icon({ name }: { name: string }) {
  const glyph: Record<string, string> = { home: '⌂', gauge: '◴', refresh: '↻', drop: '◒', clock: '◷', receipt: '▤', message: '□' };
  return <span className="service-icon" aria-hidden="true">{glyph[name] ?? '•'}</span>;
}

function Landing() {
  const { locale, t, state } = useApp();
  const active = state.cases.find((item) => item.status === 'in_progress')!;
  return <Layout><section className="hero"><div className="container hero-grid"><div><span className="eyebrow">{t.heroEyebrow}</span><h1>{t.heroTitle}</h1><p>{t.heroBody}</p><div className="actions"><Link className="button" to="/requests/new">{t.apply}</Link><Link className="button secondary" to="/complaints/new">{t.complaint}</Link></div><div className="trust-row"><span>✓ Easy to apply</span><span>✓ Track every step</span></div></div><div className="case-preview"><span className="eyebrow">Your service, one step closer</span><div className="preview-title"><strong>{categories.find((x) => x.code === active.categoryCode)?.name[locale]}</strong><Status status={active.status} /></div>{active.timeline.slice(-3).map((item, index) => <div className="mini-step" key={item.id}><span>{index + 1}</span><div><strong>{item.title}</strong><small>{item.note}</small></div></div>)}<Link to={`/cases/${active.reference}`}>Open update</Link></div></div></section><section id="services" className="section container"><div className="section-heading"><div><h2>{t.services}</h2><p>{t.servicesSub}</p></div><span className="eyebrow">Water services</span></div><div className="service-grid">{categories.filter((item) => item.kind === 'service_request').map((item) => <Link className="service-card" to={`/requests/new?category=${item.code}`} key={item.code}><Icon name={item.icon} /><h3>{item.name[locale]}</h3><p>{item.description[locale]}</p><span>Apply now</span></Link>)}</div></section><section className="steps-section"><div className="container"><h2>{t.steps}</h2><div className="steps"><Step n="01" title={t.account} /><Step n="02" title={t.describe} /><Step n="03" title={t.progress} /></div></div></section><section className="container support-banner"><div><strong>Need a hand? We’re here to help.</strong><p>Get guidance on applications, complaints, or request tracking.</p></div><span>Dato Odahe · Monday–Friday</span></section></Layout>;
}

function Step({ n, title }: { n: string; title: string }) { return <div className="step"><span>{n}</span><div><strong>{title}</strong><p>Clear guidance and updates at every stage.</p></div></div>; }

function SignIn() {
  const { setSignedIn, t } = useApp(); const navigate = useNavigate();
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setSignedIn(true); navigate('/home'); };
  return <Layout><section className="auth-wrap container"><aside><span className="eyebrow">Your citizen account</span><h1>Your water services.<br />One secure account.</h1><p>A simpler way to connect with Hawassa Water, wherever you are.</p><ul><li>Apply from anywhere</li><li>Stay informed</li><li>Have your voice heard</li></ul></aside><form className="auth-form" onSubmit={submit}><span className="eyebrow">Welcome to your citizen portal</span><h2>Welcome back</h2><p>Log in to manage your applications and complaints.</p><label>Email<input required type="email" defaultValue="hana.demo@example.test" /></label><label>Password<input required minLength={8} type="password" defaultValue="demo-password" /></label><button className="button" type="submit">{t.signIn}</button><p className="form-foot">New to Hawassa Water? <Link to="/register">Create account</Link></p></form></section></Layout>;
}

function Register() {
  return <Layout><section className="auth-wrap container"><aside><span className="eyebrow">Your citizen account</span><h1>Better service starts here.</h1><p>One household account can connect more than one home.</p></aside><form className="auth-form"><span className="eyebrow">Get started</span><h2>Create your account</h2><label>Full name<input placeholder="Your full name" /></label><label>Email<input type="email" placeholder="name@example.com" /></label><label>Phone number<input type="tel" placeholder="+251 9…" /></label><Link className="button" to="/sign-in">Continue with email</Link><p className="form-foot">Or <Link to="/register/phone">register with Telegram code</Link></p></form></section></Layout>;
}

function PhoneRegister() { const { t } = useApp(); return <Layout><Page><Link className="back-link" to="/register">← {t.back}</Link><div className="narrow-card"><span className="eyebrow">Technical proof</span><h1>{t.phoneTitle}</h1><p>{t.phoneBody}</p><label>Phone number<input type="tel" placeholder="+251 9…" /></label><button className="button" disabled>Send Telegram code</button><div className="notice warning">Provider credentials are not configured in the browser demo.</div></div></Page></Layout>; }

function Page({ children }: { children: ReactNode }) { return <section className="page container">{children}</section>; }

function RequireAuth({ children }: { children: ReactNode }) { const { signedIn } = useApp(); return signedIn ? children : <Navigate to="/sign-in" replace />; }

function Home() {
  const { state, t } = useApp();
  const counts = { all: state.cases.length, pending: state.cases.filter((x) => ['submitted', 'under_review', 'awaiting_information'].includes(x.status)).length, progress: state.cases.filter((x) => ['assigned', 'in_progress'].includes(x.status)).length, complete: state.cases.filter((x) => ['resolved', 'closed'].includes(x.status)).length };
  return <Layout portal><Page><div className="page-title"><div><span className="eyebrow">Citizen portal / {t.dashboard}</span><h1>{t.welcome}</h1><p>Your water services, requests, and updates — all in one place.</p></div><div className="actions"><Link className="button" to="/requests/new">+ {t.newRequest}</Link><Link className="button secondary" to="/complaints/new">{t.newComplaint}</Link></div></div><div className="stats"><Stat label="Total requests" value={counts.all} tone="blue" /><Stat label="Pending" value={counts.pending} tone="amber" /><Stat label="In progress" value={counts.progress} tone="cyan" /><Stat label="Completed" value={counts.complete} tone="green" /></div><div className="content-grid"><div className="panel"><div className="panel-title"><h2>{t.recent}</h2><Link to="/cases">View all requests</Link></div><CaseTable cases={state.cases} /></div><aside className="panel notifications"><div className="panel-title"><h2>{t.navInbox}</h2><Link to="/notifications">View all</Link></div>{state.notifications.slice(0, 3).map((note) => <div className="notification" key={note.id}><span className={!note.read ? 'unread-dot' : ''} /><div><strong>{note.title}</strong><p>{note.body}</p><small>{date(note.createdAt)}</small></div></div>)}</aside></div></Page></Layout>;
}

function Stat({ label, value, tone }: { label: string; value: number; tone: string }) { return <div className={`stat ${tone}`}><span>{label}</span><strong>{value}</strong><small>synthetic demo records</small></div>; }
function date(value?: string) { return value ? new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'Africa/Addis_Ababa' }).format(new Date(value)) : '—'; }

function Status({ status }: Pick<WaterCase, 'status'>) { return <span className={`status status-${status}`}>{status.replaceAll('_', ' ')}</span>; }

function CaseTable({ cases }: { cases: WaterCase[] }) {
  const { locale, t } = useApp();
  return <div className="table-wrap"><table><thead><tr><th>Reference</th><th>Service type</th><th>{t.submitted}</th><th>{t.status}</th><th><span className="sr-only">Open</span></th></tr></thead><tbody>{cases.map((item) => <tr key={item.id}><td><Link to={`/cases/${item.reference}`}>{item.reference}</Link></td><td>{categories.find((x) => x.code === item.categoryCode)?.name[locale]}</td><td>{date(item.submittedAt)}</td><td><Status status={item.status} /></td><td><Link aria-label={`Open ${item.reference}`} to={`/cases/${item.reference}`}>›</Link></td></tr>)}</tbody></table></div>;
}

function Cases() { const { state, t } = useApp(); const [query, setQuery] = useState(''); const filtered = state.cases.filter((item) => item.reference.toLowerCase().includes(query.toLowerCase())); return <Layout portal><Page><div className="page-title"><div><span className="eyebrow">Citizen portal</span><h1>{t.allCases}</h1><p>Track every service request and complaint linked to your household.</p></div><Link className="button" to="/requests/new">+ {t.newRequest}</Link></div><div className="panel"><label className="search"><span className="sr-only">Search by reference</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by reference" /></label>{filtered.length ? <CaseTable cases={filtered} /> : <Empty title="No matching requests" body="Try a different reference." />}</div></Page></Layout>; }

function CaseDetail() {
  const { reference } = useParams(); const { state, locale, t } = useApp(); const item = state.cases.find((entry) => entry.reference === reference);
  if (!item) return <Layout portal><Page><Empty title="Request not found" body="Check the reference and try again." /></Page></Layout>;
  const category = categories.find((entry) => entry.code === item.categoryCode)!;
  return <Layout portal><Page><Link className="back-link" to="/cases">← {t.back}</Link><div className="detail-heading"><div><span className="eyebrow">{item.kind.replace('_', ' ')}</span><h1>{item.reference}</h1><p>{category.name[locale]} · {item.propertyLabel}</p></div><Status status={item.status} /></div>{item.overdue && <div className="notice warning"><strong>This case is beyond the proposed demo threshold.</strong> You can request a follow-up for branch review.</div>}<div className="detail-grid"><article className="panel"><h2>{t.details}</h2><dl className="detail-list"><div><dt>Category</dt><dd>{category.name[locale]}</dd></div><div><dt>{t.property}</dt><dd>{item.propertyLabel}</dd></div><div><dt>{t.submitted}</dt><dd>{date(item.submittedAt)}</dd></div><div><dt>Description</dt><dd>{item.description}</dd></div></dl><h2>{t.timeline}</h2><ol className="timeline">{item.timeline.filter((x) => x.visibility === 'citizen').map((entry) => <li key={entry.id}><span /><div><strong>{entry.title}</strong><p>{entry.note}</p><small>{date(entry.at)}</small></div></li>)}</ol></article><aside className="panel side-actions"><h2>What you can do</h2>{!['closed', 'rejected'].includes(item.status) && <Link className="button" to={`/cases/${item.reference}/follow-up`}>{t.followUp}</Link>}<Link className="button secondary" to="/notifications">View notifications</Link><div className="notice"><strong>Reference</strong><code>{item.reference}</code></div></aside></div></Page></Layout>;
}

function CaseForm({ kind }: { kind: 'service_request' | 'complaint' }) {
  const { state, setState, locale, t } = useApp(); const navigate = useNavigate(); const query = new URLSearchParams(location.search);
  const options = categories.filter((item) => item.kind === kind); const [categoryCode, setCategory] = useState(query.get('category') ?? options[0].code); const [propertyId, setProperty] = useState(state.properties[0]?.id ?? ''); const [description, setDescription] = useState(''); const [error, setError] = useState('');
  const submit = (event: FormEvent) => { event.preventDefault(); try { const next = createCase(state, { kind, categoryCode, propertyId, description }); setState(next); navigate(`/submitted/${next.cases[0].reference}`); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Check the form and try again'); } };
  return <Layout portal><Page><Link className="back-link" to="/home">← {t.back}</Link><div className="form-layout"><div><span className="eyebrow">Citizen portal</span><h1>{kind === 'complaint' ? t.newComplaint : t.newRequest}</h1><p>Complete the form below. Required fields are marked.</p></div><form className="panel case-form" onSubmit={submit}>{error && <div className="notice error">{error}</div>}<label>{t.selectCategory}<select value={categoryCode} onChange={(e) => setCategory(e.target.value)}>{options.map((item) => <option value={item.code} key={item.code}>{item.name[locale]}</option>)}</select></label><label>{t.selectProperty}<select value={propertyId} onChange={(e) => setProperty(e.target.value)}>{state.properties.map((item) => <option value={item.id} key={item.id}>{item.label} — {item.address}</option>)}</select></label><label>{t.description}<textarea required minLength={12} maxLength={1500} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Include the details staff need to review your request." /><small>{description.length}/1500</small></label><label>Evidence (optional)<input type="file" accept=".jpg,.jpeg,.png,.pdf" multiple /><small>JPEG, PNG, or PDF · up to 3 files · 5 MiB each</small></label><div className="form-actions"><Link className="button secondary" to="/home">{t.back}</Link><button className="button" type="submit">{t.continue}</button></div></form></div></Page></Layout>;
}

function Submitted() { const { reference } = useParams(); const { t } = useApp(); return <Layout portal><Page><div className="receipt panel"><span className="success-mark">✓</span><span className="eyebrow">Success</span><h1>{t.confirmation}</h1><p>Keep this reference to track the request.</p><code>{reference}</code><div className="actions"><button className="button secondary" onClick={() => navigator.clipboard?.writeText(reference ?? '')}>{t.copyRef}</button><Link className="button" to={`/cases/${reference}`}>Track request</Link></div></div></Page></Layout>; }

function FollowUp() { const { reference } = useParams(); const { state, setState, t } = useApp(); const navigate = useNavigate(); const [reason, setReason] = useState(''); const [error, setError] = useState(''); const submit = (e: FormEvent) => { e.preventDefault(); try { const next = addEscalation(state, reference!, reason); setState(next); navigate(`/cases/${reference}`); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to submit follow-up'); } }; return <Layout portal><Page><Link className="back-link" to={`/cases/${reference}`}>← {t.back}</Link><div className="narrow-card"><span className="eyebrow">Case {reference}</span><h1>{t.followUp}</h1><p>Explain why this request needs branch review. One open follow-up is allowed.</p><form onSubmit={submit}>{error && <div className="notice error">{error}</div>}<label>Reason<textarea required minLength={12} value={reason} onChange={(e) => setReason(e.target.value)} /></label><button className="button" type="submit">Submit follow-up</button></form></div></Page></Layout>; }

function Properties() { const { state, t } = useApp(); return <Layout portal><Page><div className="page-title"><div><span className="eyebrow">Household</span><h1>{t.properties}</h1><p>One household account can manage multiple linked homes.</p></div><button className="button" disabled>Link another property</button></div><div className="card-grid">{state.properties.map((item) => <article className="panel property-card" key={item.id}><Icon name="home" /><div><h2>{item.label}</h2><p>{item.address}</p><small>Customer number: {item.customerNumber ?? 'Not assigned'}</small></div><span className="status status-closed">Verified</span></article>)}</div><div className="notice">Property link review is staff-controlled in the demo. Conflicting ownership cannot be approved concurrently.</div></Page></Layout>; }

function Notifications() { const { state, setState, t } = useApp(); const markRead = (id: string) => setState({ ...state, notifications: state.notifications.map((item) => item.id === id ? { ...item, read: true } : item) }); return <Layout portal><Page><div className="page-title"><div><span className="eyebrow">Inbox</span><h1>{t.navInbox}</h1></div></div><div className="panel notification-list">{state.notifications.map((item) => <button key={item.id} onClick={() => markRead(item.id)}><span className={!item.read ? 'unread-dot' : ''} /><div><strong>{item.title}</strong><p>{item.body}</p><small>{date(item.createdAt)}</small></div></button>)}</div></Page></Layout>; }

function Settings() { const { locale, setLocale, setState, t } = useApp(); return <Layout portal><Page><div className="page-title"><div><span className="eyebrow">Account</span><h1>{t.settings}</h1></div></div><div className="narrow-card"><label>Preferred language<select value={locale} onChange={(e) => setLocale(e.target.value as Locale)}><option value="en">English</option><option value="am">አማርኛ</option><option value="sid">Sidama</option></select></label><hr /><button className="button danger" onClick={() => setState(resetDemoState())}>{t.reset}</button></div></Page></Layout>; }

function Empty({ title, body }: { title: string; body: string }) { return <div className="empty"><Icon name="drop" /><h2>{title}</h2><p>{body}</p></div>; }

export function App() {
  const [locale, setLocaleState] = useState<Locale>(() => (globalThis.localStorage?.getItem('hawassa-locale') as Locale) || 'en');
  const [state, setStateValue] = useState<DemoState>(() => loadDemoState());
  const [signedIn, setSignedIn] = useState(() => globalThis.sessionStorage?.getItem('hawassa-signed-in') === 'true');
  const setLocale = (value: Locale) => { setLocaleState(value); globalThis.localStorage?.setItem('hawassa-locale', value); };
  const setState = (value: DemoState) => { setStateValue(value); saveDemoState(value); };
  useEffect(() => { globalThis.sessionStorage?.setItem('hawassa-signed-in', String(signedIn)); }, [signedIn]);
  const value = useMemo(() => ({ locale, setLocale, t: copy[locale] as Record<keyof typeof copy.en, string>, state, setState, signedIn, setSignedIn }), [locale, state, signedIn]);
  const secure = (node: ReactNode) => <RequireAuth>{node}</RequireAuth>;
  return <AppContext.Provider value={value}><Routes><Route path="/" element={<Landing />} /><Route path="/sign-in" element={<SignIn />} /><Route path="/register" element={<Register />} /><Route path="/register/phone" element={<PhoneRegister />} /><Route path="/home" element={secure(<Home />)} /><Route path="/properties" element={secure(<Properties />)} /><Route path="/properties/link" element={secure(<Properties />)} /><Route path="/requests/new" element={secure(<CaseForm kind="service_request" />)} /><Route path="/complaints/new" element={secure(<CaseForm kind="complaint" />)} /><Route path="/submitted/:reference" element={secure(<Submitted />)} /><Route path="/cases" element={secure(<Cases />)} /><Route path="/cases/:reference" element={secure(<CaseDetail />)} /><Route path="/cases/:reference/respond" element={secure(<CaseDetail />)} /><Route path="/cases/:reference/follow-up" element={secure(<FollowUp />)} /><Route path="/notifications" element={secure(<Notifications />)} /><Route path="/settings" element={secure(<Settings />)} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></AppContext.Provider>;
}
