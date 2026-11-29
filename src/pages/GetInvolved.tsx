import { Link } from 'react-router-dom';
import { useContent } from '../content/ContentContext';
import { cad } from '../lib/price';
import { PageHead } from '../components/PageHead';
import { Seo } from '../components/Seo';
import { SectionArtwork } from '../components/artwork';

export default function GetInvolved() {
  const { pricing } = useContent();
  const minM = cad(Math.min(...pricing.memberships.map((t) => t.priceCad)));
  const minS = cad(Math.min(...pricing.sponsorships.map((t) => t.priceCad)));
  const ways = [
    { to: '/get-involved/memberships', title: 'Become a member', text: `From ${minM} a year. Opens every BSO event to your family.` },
    { to: '/get-involved/sponsorship', title: 'Sponsor an event', text: `From ${minS}. Your business in front of member families.` },
    { to: '/get-involved/donations', title: 'Make a donation', text: 'Any amount helps the committee host the year.' },
    { to: '/get-involved/volunteer', title: 'Volunteer', text: 'Help set up, serve and run the gatherings.' },
  ];
  return (
    <>
      <Seo path="/get-involved" title="Get Involved" description="Join, sponsor, donate to or volunteer with the Brahmin Samaj of Ontario." />
      <PageHead trail={[{ label: 'Get Involved' }]} title="Four ways to be part of the samaj" />
      <section className="section cultural-section">
        <SectionArtwork scene="ways" />
        <div className="wrap">
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: 20 }}>
            {ways.map((w) => (
              <li key={w.to}><Link className="card" to={w.to} style={{ padding: 30, height: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h2 style={{ fontSize: 30 }}>{w.title}</h2><p className="muted">{w.text}</p>
                <span style={{ marginTop: 'auto', fontWeight: 700, color: 'var(--color-primary)' }}>Continue →</span>
              </Link></li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
