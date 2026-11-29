import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import '@fontsource/rozha-one/devanagari-400.css'; // the ॐ; only downloaded where the glyph is shown
import { useContent } from '../content/ContentContext';
import type { CommitteeGroup, CommitteeMember } from '../content/types';
import { CommitteeMemberCard, Portrait } from '../components/CommitteeMemberCard';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { Seo } from '../components/Seo';
import { Silk } from '../components/Silk';
import {
  CulturalBackground, DecorativeCorner, GeometricPattern, HeritageDivider, LotusOrnament, MandalaDecoration, PaisleyPattern, TempleBells,
} from '../components/artwork';
import s from './Committee.module.css';

const GROUPS: { id: CommitteeGroup; name: string; short: string; one: string }[] = [
  { id: 'executive', name: 'Executive Leadership', short: 'Executive', one: 'Executive' },
  { id: 'committee', name: 'Committee Members', short: 'Committee Members', one: 'Committee Member' },
  { id: 'trustee', name: 'Trustees', short: 'Trustees', one: 'Trustee' },
  { id: 'support', name: 'Support Team', short: 'Support Team', one: 'Support Team' },
];
const DIVIDERS = ['lotus', 'diamond', 'rangoli'] as const;

const dash = (t: string) => t.replace('-', '–');
const norm = (t: string | null) => (t ? t.replace('–', '-') : '');
const person = (n: string) => n.trim().toLowerCase();

export default function Committee() {
  const { committee } = useContent();
  const [params, setParams] = useSearchParams();
  const terms = useMemo(() => [...new Set(committee.map((m) => m.term))].sort().reverse(), [committee]);
  const asked = norm(params.get('term'));
  const term = terms.includes(asked) ? asked : terms[0] ?? '';
  const chooseTerm = (t: string) => setParams((p) => { const n = new URLSearchParams(p); if (t === terms[0]) n.delete('term'); else n.set('term', t); return n; }, { replace: true, preventScrollReset: true });

  const members = useMemo(() => committee.filter((m) => m.term === term).sort((a, b) => a.order - b.order), [committee, term]);
  const volunteers = new Set(members.map((m) => person(m.name))).size;
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  const shown = needle ? members.filter((m) => `${m.name} ${m.role}`.toLowerCase().includes(needle)) : members;
  const byGroup = GROUPS.map((g) => ({ ...g, all: members.filter((m) => m.group === g.id), list: shown.filter((m) => m.group === g.id) }));

  /* ---- profile dialog ---- */
  const [open, setOpen] = useState<CommitteeMember | null>(null);
  const show = (m: CommitteeMember) => setOpen(m);
  const close = () => setOpen(null);
  const otherRoles = open ? members.filter((m) => m !== open && person(m.name) === person(open.name)) : [];

  /* ---- sticky category bar: sits under the site header, highlights the section in view ---- */
  const [hdr, setHdr] = useState(76);
  useEffect(() => {
    const h = document.querySelector<HTMLElement>('header');
    if (!h || !('ResizeObserver' in window)) return;
    const ro = new ResizeObserver(() => setHdr(h.offsetHeight));
    ro.observe(h);
    return () => ro.disconnect();
  }, []);
  const [active, setActive] = useState<string>('all');
  // The section whose heading has passed just under the category bar is the one being read; above
  // the first section, "All Members" is.
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const line = hdr + 140;
      let current = 'all';
      for (const g of GROUPS) {
        const el = document.getElementById(`g-${g.id}`);
        if (el && el.getBoundingClientRect().top <= line) current = g.id;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        const last = [...GROUPS].reverse().find((g) => document.getElementById(`g-${g.id}`));
        const lastTop = last && document.getElementById(`g-${last.id}`)!.getBoundingClientRect().top;
        if (last && lastTop !== undefined && lastTop < window.innerHeight) current = last.id;
      }
      setActive(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(check); };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(frame); };
  }, [hdr, term, needle]);
  // On narrow screens the pill row scrolls sideways: keep the active pill in sight.
  const pillsRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = pillsRef.current, pill = ul?.querySelector<HTMLElement>('[aria-current]');
    if (!ul || !pill) return;
    const left = pill.offsetLeft - ul.offsetLeft, right = left + pill.offsetWidth;
    if (left < ul.scrollLeft || right > ul.scrollLeft + ul.clientWidth) ul.scrollTo({ left: left - 12, behavior: 'smooth' });
  }, [active]);
  const jump = (id: string) => {
    const el = document.getElementById(id === 'all' ? 'directory' : `g-${id}`);
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - hdr - 72, behavior: reduce ? 'auto' : 'smooth' });
    setActive(id);
    el.focus({ preventScroll: true });
  };

  return (
    <>
      <Seo path="/about-us/committee" title="Committee" description="Meet the volunteer committee of the Brahmin Samaj of Ontario: executive leadership, committee members, trustees and support team." />

      {/* ---------------------------------------------------------------- Compact introduction */}
      <section aria-labelledby="committee-h" className={`cultural-section ${s.intro}`}>
        <CulturalBackground className={s.introArt} reveal={false}>
          <MandalaDecoration className={s.mandalaL} variant="heritage" opacity={0.15} accentOpacity={0.5} />
          <MandalaDecoration className={s.mandalaR} variant="floral" opacity={0.13} accentOpacity={0.45} />
          <TempleBells className={s.bells} opacity={0.38} accentOpacity={0.8} />
          <PaisleyPattern className={s.paisley} opacity={0.07} accentOpacity={0.25} />
        </CulturalBackground>
        <div className={`wrap ${s.introInner}`}>
          <div className={s.omRow} aria-hidden="true">
            <i /><LotusOrnament className={s.omLotus} opacity={0.75} accentOpacity={1} /><span className={s.om}>ॐ</span><LotusOrnament className={s.omLotus} opacity={0.75} accentOpacity={1} /><i />
          </div>
          <p className={s.eyebrow}>Leadership · Unity · Seva</p>
          <h1 id="committee-h" className={s.title}>Meet Our Committee</h1>
          <p className={s.lead}>Dedicated volunteers. Shared values. One community.</p>
          {terms.length > 0 && (
            <div className={s.termPick}>
              <label htmlFor="term">Committee term</label>
              <span className={s.selectWrap}>
                <select id="term" value={term} onChange={(e) => chooseTerm(e.target.value)}>
                  {terms.map((t, i) => <option key={t} value={t}>{dash(t)}{i === 0 ? ' (current)' : ''}</option>)}
                </select>
                <Icon name="chevronDown" size={18} />
              </span>
            </div>
          )}
        </div>
      </section>

      {/* ---------------------------------------------------------------- Statistics */}
      <section aria-label={`The ${dash(term)} committee in numbers`} className={s.stats}>
        <ul className={`wrap ${s.statList}`}>
          {byGroup.map((g) => (
            <li key={g.id}>
              <a href={`#g-${g.id}`} onClick={(e) => { e.preventDefault(); jump(g.id); }}>
                <strong>{g.all.length}</strong>
                <span>{g.all.length === 1 ? g.one : g.short}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className={s.statNote}>{volunteers} volunteers serving in {dash(term)}{volunteers < members.length ? ', some in more than one role' : ''}</p>
      </section>

      {/* ---------------------------------------------------------------- Category bar and search */}
      <nav aria-label="Committee sections" className={s.catBar} style={{ top: hdr }}>
        <div className={`wrap ${s.catInner}`}>
          <ul ref={pillsRef} className={s.pills}>
            <li>
              <button type="button" className={s.pill} aria-current={active === 'all' ? 'true' : undefined} onClick={() => jump('all')}>
                All Members <span className={s.count}>{shown.length}</span>
              </button>
            </li>
            {byGroup.filter((g) => g.all.length).map((g) => (
              <li key={g.id}>
                <button type="button" className={s.pill} aria-current={active === g.id ? 'true' : undefined} onClick={() => jump(g.id)} disabled={!g.list.length}>
                  {g.short} <span className={s.count}>{g.list.length}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className={s.search}>
            <label htmlFor="member-q" className="sr-only">Search members by name or role</label>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></svg>
            <input id="member-q" type="search" placeholder="Search name or role" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" />
          </div>
        </div>
      </nav>
      <p className="sr-only" role="status" aria-live="polite">{needle ? `${shown.length} ${shown.length === 1 ? 'member matches' : 'members match'} “${q.trim()}”` : ''}</p>

      {/* ---------------------------------------------------------------- Directory */}
      <div id="directory" tabIndex={-1} className={`cultural-section ${s.directory}`}>
        <CulturalBackground>
          <GeometricPattern className={s.jali} opacity={0.05} tile={56} />
        </CulturalBackground>
        <div key={term} className={s.termSwap}>
          {!shown.length && (
            <div className={`wrap ${s.empty}`}>
              <LotusOrnament className={s.emptyLotus} opacity={0.5} accentOpacity={0.9} />
              <h2>No members match “{q.trim()}”</h2>
              <p>Try a first name, a last name or a role such as Trustee.</p>
              <button type="button" className="btn btn-outline" onClick={() => setQ('')}>Clear search</button>
            </div>
          )}
          {byGroup.filter((g) => g.list.length).map((g, gi) => (
            <section key={g.id} id={`g-${g.id}`} tabIndex={-1} aria-labelledby={`h-${g.id}`} className={`${s.group} ${g.id === 'executive' ? s.execGroup : ''}`}>
              {gi > 0 && <HeritageDivider className={s.divider} variant={DIVIDERS[(gi - 1) % DIVIDERS.length]} opacity={0.4} accentOpacity={0.95} />}
              <div className="wrap">
                <header className={s.groupHead}>
                  <LotusOrnament className={s.headLotus} opacity={0.7} accentOpacity={1} />
                  <h2 id={`h-${g.id}`}>{g.name}</h2>
                  <p>{g.list.length === 1 ? '1 member' : `${g.list.length} members`}{needle && g.list.length !== g.all.length ? ` of ${g.all.length}` : ''}</p>
                </header>
                <div className={g.id === 'executive' ? s.execFrame : undefined}>
                  {g.id === 'executive' && (['tl', 'tr', 'bl', 'br'] as const).map((c) => (
                    <DecorativeCorner key={c} corner={c} className={`${s.execCorner} ${s[`ec_${c}`]}`} opacity={0.5} accentOpacity={1} />
                  ))}
                  <ul className={`${s.grid} ${g.id === 'executive' ? s.gridExec : s.gridStd}`} style={{ '--n': g.list.length } as React.CSSProperties}>
                    {g.list.map((m, i) => (
                      <li key={`${m.name}-${m.role}`} style={{ '--i': i } as React.CSSProperties}>
                        <CommitteeMemberCard m={m} featured={g.id === 'executive'} eager={g.id === 'executive'} onOpen={() => show(m)} />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          ))}
        </div>
      </div>

      {/* ---------------------------------------------------------------- Volunteer call to action */}
      <section aria-labelledby="vol-h" className={`silk ${s.cta}`}>
        <Silk />
        <CulturalBackground className={s.ctaArt}>
          <MandalaDecoration className={s.ctaMandala} variant="floral" color="var(--color-accent)" accent="var(--color-accent)" opacity={0.16} accentOpacity={0.3} />
          {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
            <DecorativeCorner key={c} corner={c} className={`${s.ctaCorner} ${s[`cc_${c}`]}`} color="var(--color-accent)" accent="var(--color-accent)" opacity={0.45} accentOpacity={0.85} />
          ))}
        </CulturalBackground>
        <div className={`wrap ${s.ctaInner}`}>
          <LotusOrnament className={s.ctaLotus} color="var(--color-accent)" accent="var(--color-accent)" opacity={0.8} accentOpacity={1} />
          <h2 id="vol-h">Serving Together. Growing Together.</h2>
          <p>Help us preserve our heritage, strengthen our community, and create meaningful experiences for future generations.</p>
          <Link className="btn btn-accent" to="/get-involved/volunteer">Volunteer with BSO</Link>
        </div>
      </section>

      {/* ---------------------------------------------------------------- Member profile */}
      {open && (
        <Modal labelledBy="profile-h" onClose={close}>
          <div className={s.sheet}>
            <MandalaDecoration className={s.sheetMandala} variant="heritage" opacity={0.08} accentOpacity={0.3} />
            <div className={s.sheetPortrait}><Portrait m={open} eager /></div>
            <div className={s.sheetBody}>
              <p className={s.sheetTerm}>Committee {dash(open.term)}</p>
              <h2 id="profile-h">{open.name}</h2>
              <p className={s.sheetRole}>{open.role}</p>
              {otherRoles.length > 0 && <p className={s.sheetAlso}>Also serves as {otherRoles.map((m) => m.role).join(' and ')}</p>}
              <HeritageDivider className={s.sheetRule} variant="diamond" opacity={0.4} accentOpacity={1} />
              {(open.email || open.phone) && (
                <ul className={s.sheetContact}>
                  {open.email && <li><a href={`mailto:${open.email}`}>{open.email}</a></li>}
                  {open.phone && <li><a href={`tel:${open.phone}`}>{open.phone}</a></li>}
                </ul>
              )}
              <p className={s.sheetNote}>Messages for committee members go through the samaj office, which passes them on.</p>
              <Link className={`btn btn-primary ${s.sheetBtn}`} to="/contact-us?topic=Other" onClick={close}>Contact via the Samaj</Link>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
