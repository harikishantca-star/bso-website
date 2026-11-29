import { Link } from 'react-router-dom';
import { useContent } from '../content/ContentContext';
import { splitEvents } from '../lib/events';
import { PageHead } from '../components/PageHead';
import { PaymentNote } from '../components/PayLink';
import { PricingCard } from '../components/PricingCard';
import { Seo } from '../components/Seo';
import { SectionArtwork } from '../components/artwork';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function Sponsorship() {
  const { events, pricing, site } = useContent();
  const { past } = splitEvents(events);
  const year = past[0]?.date?.slice(0, 4);
  const season = past.filter((e) => e.date?.startsWith(year ?? ''));
  return (
    <>
      <Seo path="/get-involved/sponsorship" title="Sponsorship" description="Sponsor Brahmin Samaj of Ontario events: Title Platinum, Diamond, Gold and Silver tiers, paid online on Square." />
      <PageHead trail={[{ label: 'Get Involved', to: '/get-involved' }, { label: 'Sponsorship' }]} title="Sponsor the samaj’s year of gatherings"
        intro="Local businesses keep BSO events affordable for families. Choose a tier, pay on Square, and send us your logo." />
      <section aria-labelledby="tiers-h" className="section cultural-section">
        <SectionArtwork scene="tiers" />
        <div className="wrap stack" style={{ gap: 32 }}>
          <h2 id="tiers-h">{pricing.sponsorships.length} ways to sponsor</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(270px, 100%), 1fr))', gap: 20 }}>
            {pricing.sponsorships.map((t) => <PricingCard key={t.id} tier={t} kind="sponsor" />)}
          </div>
          <PaymentNote />
        </div>
      </section>
      {season.length > 0 && (
        <section aria-labelledby="reach-h" className="section section--sand cultural-section">
          <SectionArtwork scene="reach" />
          <div className="wrap split" style={{ alignItems: 'flex-start' }}>
            <div className="stack" style={{ gap: 16 }}>
              <h2 id="reach-h">Where your name is seen</h2>
              <p className="lede">BSO gathers member families from across the GTA through the year. In {year} that meant {season.length} events.</p>
            </div>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: 12, flexGrow: 1.4 }}>
              {season.map((e) => (
                <li key={e.slug} className="card" style={{ padding: '18px 20px' }}>
                  <strong style={{ display: 'block', fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 22, color: 'var(--color-primary-hover)', lineHeight: 1.2 }}>{e.title}</strong>
                  {e.address.split(', ').at(-1)} · {MONTHS[Number(e.date?.slice(5, 7)) - 1]}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <section style={{ padding: '80px 0 112px' }}>
        <div className="wrap section-head" style={{ alignItems: 'center', margin: '0 auto' }}>
          <div className="stack" style={{ gap: 10, maxWidth: 640 }}>
            <h2 style={{ fontSize: 'clamp(28px, 3vw, 34px)' }}>Paid already? Send your logo</h2>
            <p className="lede muted">Email it to {site.email} with your business name and website, and we will add you to <Link to="/about-us/our-sponsors">Our Sponsors</Link>.</p>
          </div>
          <a className="btn btn-outline" href={`mailto:${site.email}?subject=Sponsor%20logo`}>Email your logo</a>
        </div>
      </section>
    </>
  );
}
