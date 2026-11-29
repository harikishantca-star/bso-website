import { useCallback, useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, NavLink, Route, Routes, useParams } from 'react-router-dom';
import { bundled, CONTENT_KEYS, type ContentBundle, type ContentKey } from '../content';
import { schemas } from '../content/schemas';
import { Icon } from '../components/Icon';
import { Logo, SiteIcon } from '../components/Logo';
import { Fields, setIn, type Errors, type Obj } from './FormEngine';
import { isObj, SECTIONS, type SectionDef } from './sections';
import { store, type AdminUser, type SavedMeta } from './store';
import './admin.css';

const siteHref = (p: string) => (import.meta.env.VITE_ROUTER === 'hash' ? `./#${p}` : p);

type Drafts = Partial<Record<ContentKey, unknown>>;

export default function AdminApp() {
  const [user, setUser] = useState<AdminUser | null | undefined>(undefined);
  const [authError, setAuthError] = useState<string>();

  const check = useCallback(() => {
    store.currentUser().then((u) => { setUser(u); setAuthError(undefined); }).catch((e: Error) => { setUser(null); setAuthError(e.message); });
  }, []);
  useEffect(() => { check(); return store.onAuthChange(check); }, [check]);

  return (
    <div className="adm">
      <Helmet><title>BSO admin</title><meta name="robots" content="noindex" /></Helmet>
      <SiteIcon />
      {user === undefined ? <div className="a-center"><p>Loading…</p></div>
        : user === null ? <Login error={authError} />
        : <Portal user={user} />}
    </div>
  );
}

/* ---------------- Sign in ---------------- */

function Login({ error }: { error?: string }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<{ sent?: boolean; error?: string; busy?: boolean }>({});
  const demo = store.mode === 'demo';
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { setState({ error: 'Enter the email address the committee has on file' }); return; }
    setState({ busy: true });
    const r = await store.sendLoginLink(email.trim().toLowerCase());
    setState(r.error ? { error: r.error } : { sent: true });
  };
  const google = async () => {
    setState({ busy: true });
    const r = await store.signInWithGoogle!();
    if (r.error) setState({ error: r.error }); // on success the browser is already leaving for Google
  };
  return (
    <div className="a-login">
      <div className="a-login-art bandhani" aria-hidden="true" />
      <main className="a-login-card">
        <div className="a-brand"><Logo className="a-disc" /><span>Brahmin Samaj of Ontario<small>Website admin</small></span></div>
        {state.sent ? (
          <div role="status" className="a-stack">
            <h1>Check your email</h1>
            <p>We sent a sign-in link to <strong>{email}</strong>. Open it on this device; it works once and expires in an hour.</p>
            <button type="button" className="a-btn a-btn-text" onClick={() => setState({})}>Use a different email</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="a-stack">
            <h1>Sign in to edit the website</h1>
            <p className="a-muted">{demo ? 'Demo mode: enter any email to look around. Changes stay in this browser.' : 'For committee members on the admin list. Sign in with Google, or get a one-time link by email. No password needed.'}</p>
            {error && <p className="a-err" role="alert">{error}</p>}
            {store.signInWithGoogle && (
              <>
                <button type="button" className="a-btn a-btn-quiet a-btn-lg" onClick={google} disabled={state.busy}>
                  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
                  Continue with Google
                </button>
                <p className="a-or"><span>or use your email</span></p>
              </>
            )}
            <div className="a-field">
              <label className="a-label" htmlFor="login-email">Email</label>
              <input id="login-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={state.error ? true : undefined} aria-describedby={state.error ? 'login-err' : undefined} />
              {state.error && <p className="a-err" id="login-err">{state.error}</p>}
            </div>
            <button type="submit" className="a-btn a-btn-primary a-btn-lg" disabled={state.busy}>{state.busy ? 'Sending…' : demo ? 'Enter the demo' : 'Email me a sign-in link'}</button>
            <Link to="/" className="a-back"><Icon name="arrowLeft" size={16} />Back to the website</Link>
          </form>
        )}
      </main>
    </div>
  );
}

/* ---------------- Portal shell ---------------- */

function Portal({ user }: { user: AdminUser }) {
  const [base, setBase] = useState<ContentBundle>(bundled);
  const [meta, setMeta] = useState<Partial<Record<ContentKey, SavedMeta>>>({});
  const [drafts, setDrafts] = useState<Drafts>({});
  const [loadError, setLoadError] = useState<string>();
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    store.load().then((r) => { setBase((b) => ({ ...b, ...(r.data as Partial<ContentBundle>) })); setMeta(r.meta); }).catch((e: Error) => setLoadError(e.message));
  }, []);

  const dirty = CONTENT_KEYS.filter((k) => drafts[k] !== undefined);
  useEffect(() => {
    if (!dirty.length) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty.length]);

  const ctx: EditorCtx = {
    base, meta, drafts,
    setDraft: (k, v) => setDrafts((d) => ({ ...d, [k]: v })),
    discard: (k) => setDrafts((d) => { const n = { ...d }; delete n[k]; return n; }),
    saved: (k, data, m) => { setBase((b) => ({ ...b, [k]: data })); setMeta((x) => ({ ...x, [k]: m })); setDrafts((d) => { const n = { ...d }; delete n[k]; return n; }); },
  };

  return (
    <div className="a-shell">
      <aside className={`a-side ${menu ? 'is-open' : ''}`}>
        <div className="a-side-top">
          <Link to="/admin" className="a-brand a-brand-side" onClick={() => setMenu(false)}><Logo tone="dark" className="a-disc" /><span>Website admin</span></Link>
          <button type="button" className="a-menu-btn" aria-expanded={menu} aria-controls="a-nav" onClick={() => setMenu(!menu)}><Icon name={menu ? 'close' : 'menu'} size={18} />{menu ? 'Close' : 'Menu'}</button>
        </div>
        <nav id="a-nav" aria-label="Admin sections" className="a-nav">
          <NavLink to="/admin" end onClick={() => setMenu(false)}><Icon name="settings" size={18} />Overview</NavLink>
          {SECTIONS.map((s) => (
            <NavLink key={s.key} to={`/admin/${s.key}`} onClick={() => setMenu(false)}>
              <Icon name={s.icon} size={18} />{s.label}
              {drafts[s.key] !== undefined && <span className="a-dot" title="Unsaved changes"><span className="sr-only">unsaved changes</span></span>}
            </NavLink>
          ))}
          <div className="a-nav-foot">
            <a href={siteHref('/')} target="_blank" rel="noopener noreferrer"><Icon name="external" size={18} />View the website</a>
            <p className="a-who">{user.email}</p>
            <button type="button" onClick={() => store.signOut()}><Icon name="logout" size={18} />Sign out</button>
          </div>
        </nav>
      </aside>
      <main className="a-main" id="main">
        {store.mode === 'demo' && (
          <div className="a-demo" role="note">
            <span><strong>Demo mode.</strong> Changes are saved in this browser only and show on the website in this browser. Connect Supabase to go live.</span>
            <button type="button" className="a-btn a-btn-text" onClick={() => { store.resetDemo?.(); window.location.reload(); }}>Reset demo content</button>
          </div>
        )}
        {loadError && <p className="a-err a-banner" role="alert">Could not load the latest content ({loadError}). You are seeing the built-in copy; saving may fail.</p>}
        <Routes>
          <Route index element={<Overview ctx={ctx} user={user} />} />
          <Route path=":section" element={<EditorRoute ctx={ctx} />} />
        </Routes>
      </main>
    </div>
  );
}

interface EditorCtx {
  base: ContentBundle;
  meta: Partial<Record<ContentKey, SavedMeta>>;
  drafts: Drafts;
  setDraft: (k: ContentKey, v: unknown) => void;
  discard: (k: ContentKey) => void;
  saved: (k: ContentKey, data: unknown, m: SavedMeta) => void;
}

const ago = (iso?: string) => {
  if (!iso) return '';
  const d = (Date.now() - new Date(iso).getTime()) / 60000;
  if (d < 1) return 'just now';
  if (d < 60) return `${Math.round(d)} min ago`;
  if (d < 1440) return `${Math.round(d / 60)} h ago`;
  return new Date(iso).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' });
};

/* ---------------- Overview ---------------- */

function Overview({ ctx, user }: { ctx: EditorCtx; user: AdminUser }) {
  const c = ctx.base;
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = c.events.filter((e) => !e.date || e.date >= today);
  const tasks: { text: string; to: ContentKey }[] = [];
  const allTiers = [...c.pricing.memberships, ...c.pricing.sponsorships];
  const badLinks = allTiers.filter((t) => t.paymentUrl.includes('REPLACE')).length + (c.pricing.donation.paymentUrl.includes('REPLACE') ? 1 : 0);
  if (badLinks) tasks.push({ text: `${badLinks} Square payment link${badLinks > 1 ? 's are' : ' is'} still a placeholder`, to: 'pricing' });
  if (c.pricing.benefitsPendingNote) tasks.push({ text: 'Member and sponsor benefits are marked “to be confirmed”', to: 'pricing' });
  const tba = upcoming.filter((e) => !e.date).length;
  if (tba) tasks.push({ text: `${tba} upcoming event${tba > 1 ? 's have' : ' has'} no date yet`, to: 'events' });
  const noLogo = c.sponsors.filter((s) => !s.logo).length;
  if (noLogo) tasks.push({ text: `${noLogo} sponsor${noLogo > 1 ? 's have' : ' has'} no logo`, to: 'sponsors' });
  const noPhoto = c.committee.filter((m) => !m.photo).length;
  if (noPhoto) tasks.push({ text: `${noPhoto} committee member${noPhoto > 1 ? 's have' : ' has'} no portrait`, to: 'committee' });
  const emptyAlbums = c.galleries.filter((g) => !g.photos.length).length;
  if (emptyAlbums) tasks.push({ text: `${emptyAlbums} album${emptyAlbums > 1 ? 's have' : ' has'} no photos`, to: 'galleries' });
  const noSlide = c.site.heroSlides.filter((s) => !s.image).length;
  if (noSlide) tasks.push({ text: `${noSlide} home slideshow photo${noSlide > 1 ? 's are' : ' is'} missing`, to: 'site' });
  if (!c.site.president.message) tasks.push({ text: 'The President’s full message is not written in yet', to: 'site' });

  const counts: Record<ContentKey, string> = {
    events: `${upcoming.length} upcoming · ${c.events.length - upcoming.length} past`,
    committee: `${new Set(c.committee.map((m) => m.name)).size} people`,
    sponsors: `${c.sponsors.length} sponsors`,
    galleries: `${c.galleries.length} albums · ${c.galleries.reduce((n, g) => n + g.photos.length, 0)} photos`,
    pricing: `${c.pricing.memberships.length} memberships · ${c.pricing.sponsorships.length} tiers`,
    site: 'Slideshow, President, contact',
    legal: '2 pages',
  };
  const first = user.email.split('@')[0]!.split(/[._-]/)[0]!;
  return (
    <div className="a-page">
      <header className="a-page-head">
        <h1>Namaste, {first.charAt(0).toUpperCase() + first.slice(1)}</h1>
        <p className="a-muted">Everything on brahminsamajontario.org is edited here. Saved changes are live on the website at once.</p>
      </header>
      <div className="a-overview">
        <section aria-labelledby="todo-h" className="a-card a-todo">
          <h2 id="todo-h">Before launch</h2>
          {tasks.length ? (
            <ul>{tasks.map((t) => <li key={t.text}><Link to={`/admin/${t.to}`}><span>{t.text}</span><Icon name="arrowRight" size={16} /></Link></li>)}</ul>
          ) : <p className="a-muted">Nothing outstanding. The site is complete.</p>}
        </section>
        <section aria-labelledby="sec-h" className="a-sections">
          <h2 id="sec-h" className="sr-only">Sections</h2>
          {SECTIONS.map((s) => (
            <Link key={s.key} to={`/admin/${s.key}`} className="a-card a-tile">
              <span className="a-tile-icon"><Icon name={s.icon} size={20} /></span>
              <span className="a-tile-body"><strong>{s.label}</strong><span>{counts[s.key]}</span><small>{ctx.meta[s.key]?.updatedAt ? `Saved ${ago(ctx.meta[s.key]?.updatedAt)}${ctx.meta[s.key]?.updatedBy ? ` by ${ctx.meta[s.key]!.updatedBy}` : ''}` : 'Not edited in the portal yet'}</small></span>
              {ctx.drafts[s.key] !== undefined && <span className="a-pill">Unsaved</span>}
            </Link>
          ))}
        </section>
      </div>
    </div>
  );
}

/* ---------------- Section editor ---------------- */

function EditorRoute({ ctx }: { ctx: EditorCtx }) {
  const { section } = useParams();
  const def = SECTIONS.find((s) => s.key === section);
  if (!def) return <div className="a-page"><h1>Section not found</h1><Link to="/admin">Back to overview</Link></div>;
  return <Editor key={def.key} def={def} ctx={ctx} />;
}

function issuesToErrors(issues: { path: (string | number)[]; message: string }[]): Errors {
  const out: Errors = {};
  for (const i of issues) { const k = i.path.join('.'); if (!out[k]) out[k] = i.message; }
  return out;
}

function Editor({ def, ctx }: { def: SectionDef; ctx: EditorCtx }) {
  const k = def.key;
  const value = (ctx.drafts[k] ?? ctx.base[k]) as unknown;
  const dirty = ctx.drafts[k] !== undefined;
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<{ kind: 'ok' | 'err'; text: string }>();
  const [busy, setBusy] = useState(false);

  const onChange = (path: (string | number)[], v: unknown) => {
    // Lists are edited at the root ([] path) for list sections; objects by field name.
    const rootIsList = def.root.kind === 'list';
    const next = rootIsList ? setIn(value, path.slice(1), v) : setIn(value, path.slice(1), v);
    ctx.setDraft(k, next);
    setStatus(undefined);
    if (Object.keys(errors).length) {
      const r = schemas[k].safeParse(next);
      setErrors(r.success ? {} : issuesToErrors(r.error.issues));
    }
  };

  const save = async () => {
    const r = schemas[k].safeParse(value);
    if (!r.success) {
      const e = issuesToErrors(r.error.issues);
      setErrors(e);
      setStatus({ kind: 'err', text: `${Object.keys(e).length === 1 ? '1 field needs' : `${Object.keys(e).length} fields need`} a fix before saving. They are marked in red.` });
      requestAnimationFrame(() => document.querySelector<HTMLElement>('.adm [aria-invalid="true"], .adm .is-bad')?.scrollIntoView({ block: 'center' }));
      return;
    }
    setBusy(true);
    try {
      const { data, meta } = await store.save(k, r.data);
      ctx.saved(k, data, meta);
      // Refresh the site-wide content, so a new logo shows in the portal's own header straight away.
      window.dispatchEvent(new Event('bso-content-changed'));
      setErrors({});
      setStatus({ kind: 'ok', text: 'Saved. The website shows it now.' });
    } catch (e) {
      setStatus({ kind: 'err', text: `Could not save: ${(e as Error).message}. Your changes are still here; try again.` });
    } finally { setBusy(false); }
  };

  // Wrap root lists/objects so the engine can address them by name.
  const wrapped: Obj = { [def.root.name]: value };
  const errorsWrapped = useMemo(() => Object.fromEntries(Object.entries(errors).map(([p, m]) => [p ? `${def.root.name}.${p}` : def.root.name, m])), [errors, def.root.name]);

  return (
    <div className="a-page">
      <header className="a-page-head a-row-between">
        <div>
          <h1>{def.label}</h1>
          <p className="a-muted">{def.blurb}</p>
          {ctx.meta[k]?.updatedAt && <p className="a-meta">Last saved {ago(ctx.meta[k]?.updatedAt)}{ctx.meta[k]?.updatedBy ? ` by ${ctx.meta[k]!.updatedBy}` : ''}</p>}
        </div>
        <a className="a-btn a-btn-quiet" href={siteHref(def.sitePath)} target="_blank" rel="noopener noreferrer"><Icon name="external" size={16} />View on website</a>
      </header>

      <div className="a-card a-editor">
        {def.root.kind === 'object' && isObj(value)
          ? <Fields fields={def.root.fields} value={value} path={[def.root.name]} onChange={onChange} errors={errorsWrapped} />
          : <Fields fields={[def.root]} value={wrapped} path={[]} onChange={onChange} errors={errorsWrapped} />}
      </div>

      <div className={`a-savebar ${dirty || status ? 'is-on' : ''}`} role="region" aria-label="Save changes">
        <p role="status" className={status?.kind === 'err' ? 'a-err' : status?.kind === 'ok' ? 'a-ok' : ''}>
          {status?.text ?? (dirty ? 'You have unsaved changes.' : 'All changes saved.')}
        </p>
        <div className="a-row">
          {dirty && <button type="button" className="a-btn a-btn-text" onClick={() => { ctx.discard(k); setErrors({}); setStatus(undefined); }}>Discard changes</button>}
          <button type="button" className="a-btn a-btn-primary" onClick={save} disabled={!dirty || busy}>{busy ? 'Saving…' : 'Save and publish'}</button>
        </div>
      </div>
    </div>
  );
}
