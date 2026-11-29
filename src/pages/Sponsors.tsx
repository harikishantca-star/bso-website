import { Link } from 'react-router-dom';
import { useContent } from '../content/ContentContext';
import type { SponsorTier } from '../content/types';
import { PageHead } from '../components/PageHead';
import { Seo } from '../components/Seo';
import { Silk } from '../components/Silk';
import { SponsorGrid } from '../components/SponsorGrid';
import { SectionArtwork } from '../components/artwork';

const GROUPS: { tiers: SponsorTier[]; name: string; covers: string; empty: string; min: number; tall?: boolean }[] = [
  { tiers: ['title-platinum', 'diamond'], name: 'Title Platinum and Diamond', covers: 'Full year', empty: 'Title Platinum and Diamond sponsors will be listed here.', min: 260, tall: true },
  { tiers: ['gold'], name: 'Gold', covers: 'Navratri and Diwali', empty: 'Gold sponsors for the Navratri and Diwali season will be listed here.', min: 220 },
  { tiers: ['silver'], name: 'Silver', covers: 'Single events', empty: 'Silver sponsors are thanked here for the event they support.', min: 200 },
];

export default function Sponsors() {
  const { sponsors } = useContent();
  const term = sponsors[0]?.term ?? '';
  return (
    <>
      <Seo path="/about-us/our-sponsors" title="Our Sponsors" description="The local businesses and families who sponsor Brahmin Samaj of Ontario events." />
      <PageHead trail={[{ label: 'About Us', to: '/about-us' }, { label: 'Our Sponsors' }]} title={`The businesses and families behind our ${term} season`}
        intro="Every garba hall, havan and picnic site is paid for in part by these sponsors. Please thank them with your business." />
      <div className="cultural-section" style={{ paddingTop: 24 }}>
      <SectionArtwork scene="sponsors" />
      {GROUPS.map((g) => {
        const list = sponsors.filter((s) => g.tiers.includes(s.tier));
        return (
          <section key={g.name} aria-labelledby={`t-${g.tiers[0]}`} style={{ paddingTop: 80 }}>
            <div className="wrap stack" style={{ gap: 26 }}>
              <div className="row" style={{ alignItems: 'baseline', justifyContent: 'space-between', gap: '12px 24px', borderBottom: '1px solid var(--color-border)', paddingBottom: 18 }}>
                <h2 id={`t-${g.tiers[0]}`}>{g.name}</h2>
                <span className="muted" style={{ fontSize: 17 }}>{g.covers} {term}</span>
              </div>
              {list.length ? <SponsorGrid sponsors={list} min={g.min} tall={g.tall} /> : (
                <div className="dashed-box row" style={{ alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                  <p style={{ maxWidth: '52ch' }}>{g.empty}</p>
                  <Link className="btn btn-outline" to="/get-involved/sponsorship">See {g.name} sponsorship</Link>
                </div>
              )}
            </div>
          </section>
        );
      })}
      </div>
      <section style={{ padding: '96px 0 112px' }}>
        <div className="wrap">
          <div className="bandhani silk" style={{ borderRadius: 28, padding: 'clamp(14px, 2.4vw, 28px)' }}>
            <Silk />
            <div className="row silk" style={{ background: 'var(--color-primary-surface)', borderRadius: 20, padding: 'clamp(28px, 4vw, 48px)', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
              <Silk />
              <h2 style={{ color: 'var(--color-text-inverse)', maxWidth: '20ch' }}>Put your business in front of the samaj</h2>
              <Link className="btn btn-primary" to="/get-involved/sponsorship">See sponsorship tiers</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
