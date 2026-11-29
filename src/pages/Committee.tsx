import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../content/ContentContext';
import type { CommitteeGroup } from '../content/types';
import { MemberCard } from '../components/MemberCard';
import { PageHead } from '../components/PageHead';
import { Seo } from '../components/Seo';
import { HeritageDivider, SectionArtwork } from '../components/artwork';

const GROUPS: { id: CommitteeGroup; name: string; min: number }[] = [
  { id: 'executive', name: 'Executive', min: 240 },
  { id: 'committee', name: 'Committee Members', min: 180 },
  { id: 'trustee', name: 'Trustees', min: 180 },
  { id: 'support', name: 'Support Team', min: 180 },
];

const display = (t: string) => t.replace('-', '–');

export default function Committee() {
  const { committee } = useContent();
  const terms = [...new Set(committee.map((m) => m.term))].sort().reverse();
  const [term, setTerm] = useState(terms[0] ?? '');
  const members = committee.filter((m) => m.term === term).sort((a, b) => a.order - b.order);
  const people = new Set(members.map((m) => m.name)).size;

  return (
    <>
      <Seo path="/about-us/committee" title="Committee" description="Meet the volunteer committee of the Brahmin Samaj of Ontario: executive, committee members, trustees and support team." />
      <PageHead trail={[{ label: 'About Us', to: '/about-us' }, { label: 'Committee' }]} title={`The ${display(term)} committee`}
        intro={`${people} volunteers, elected at the AGM, run every event, payment and photo album. Reach any of them through the samaj office.`}>
        {terms.length > 1 && (
          <div className="field" style={{ maxWidth: 280, marginTop: 6 }}>
            <label htmlFor="term" style={{ color: 'var(--color-text-inverse)' }}>Committee term</label>
            <select id="term" value={term} onChange={(e) => setTerm(e.target.value)}>
              {terms.map((t) => <option key={t} value={t}>{display(t)}</option>)}
            </select>
          </div>
        )}
      </PageHead>

      <div className="cultural-section">
      <SectionArtwork scene="committee" />
      {GROUPS.map((g) => {
        const list = members.filter((m) => m.group === g.id);
        if (!list.length) return null;
        return (
          <section key={g.id} aria-labelledby={`g-${g.id}`} style={{ padding: '80px 0 8px' }}>
            <div className="wrap stack" style={{ gap: 28 }}>
              <div className="row" style={{ alignItems: 'baseline', gap: 16 }}>
                <h2 id={`g-${g.id}`}>{g.name}</h2>
                <span className="muted" style={{ fontSize: 17 }}>{list.length === 1 ? '1 person' : `${list.length} people`}</span>
              </div>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 20, gridTemplateColumns: `repeat(auto-fill, minmax(min(${g.min}px, 100%), 1fr))` }}>
                {list.map((m) => <MemberCard key={`${m.name}-${m.role}`} m={m} />)}
              </ul>
            </div>
          </section>
        );
      })}
      <div style={{ height: 80 }} />
      </div>

      <section style={{ padding: '0 0 112px' }}>
        <div className="wrap">
          <HeritageDivider variant="diamond" opacity={0.5} accentOpacity={0.85} style={{ maxWidth: 520, margin: '0 auto 48px' }} />
          <div className="section-head" style={{ alignItems: 'center', margin: 0 }}>
            <h2 style={{ fontSize: 'clamp(28px, 3vw, 36px)', maxWidth: '22ch' }}>Want to help the committee run an event?</h2>
            <Link className="btn btn-primary" to="/get-involved/volunteer">Volunteer with BSO</Link>
          </div>
        </div>
      </section>
    </>
  );
}
