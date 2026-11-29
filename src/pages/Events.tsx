import { Link } from 'react-router-dom';
import { useContent } from '../content/ContentContext';
import { splitEvents } from '../lib/events';
import { cad } from '../lib/price';
import { EventRow } from '../components/EventCard';
import { Icon } from '../components/Icon';
import { PageHead } from '../components/PageHead';
import { Seo } from '../components/Seo';
import { SectionArtwork } from '../components/artwork';

export function MembersOnlyNotice() {
  const { pricing } = useContent();
  const from = cad(Math.min(...pricing.memberships.map((t) => t.priceCad)));
  return (
    <div role="note" className="notice">
      <p><Icon name="lock" size={24} />All BSO events are for paid members only.</p>
      <Link className="btn" to="/get-involved/memberships" style={{ background: 'var(--color-primary-active)', color: 'var(--color-text-inverse)' }}>Pay membership · from {from}</Link>
    </div>
  );
}

export default function Events() {
  const { events } = useContent();
  const { upcoming, past } = splitEvents(events);
  const years = [...new Set(past.map((e) => e.date?.slice(0, 4)))].filter(Boolean).join(' and ');
  return (
    <>
      <Seo path="/events" title="Events" description="Upcoming Brahmin Samaj of Ontario events: pooja, havan, Navratri garba, picnics, Diwali and the AGM. Past events are listed below." />
      <PageHead trail={[{ label: 'Events' }]} title="Events for member families" intro="Upcoming gatherings come first, soonest on top. Every event needs a paid membership for the year." />
      <section aria-labelledby="up-h" className="cultural-section" style={{ padding: '64px 0 48px' }}>
        <SectionArtwork scene="upcoming" />
        <div className="wrap stack" style={{ gap: 24 }}>
          <MembersOnlyNotice />
          <h2 id="up-h" style={{ marginTop: 32 }}>Upcoming</h2>
          {upcoming.length ? (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
              {upcoming.map((e) => <EventRow key={e.slug} e={e} />)}
            </ul>
          ) : <p className="dashed-box lede">New dates are announced after each committee meeting. Follow us on Facebook or Instagram to hear first.</p>}
        </div>
      </section>
      <section id="past-section" aria-labelledby="past-h" style={{ padding: '16px 0 112px' }}>
        <div className="wrap">
          <details id="past" open={upcoming.length === 0} style={{ borderTop: '1px solid var(--color-border)', paddingTop: 8 }}>
            <summary style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, minHeight: 72, flexWrap: 'wrap' }}>
              <h2 id="past-h">Past events <span style={{ fontFamily: 'var(--font-body)', fontSize: 19, color: 'var(--color-text-secondary)' }}>· {past.length} in {years}</span></h2>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700, color: 'var(--color-primary)' }}>Show or hide<Icon name="chevronDown" stroke={2.4} /></span>
            </summary>
            <ul style={{ listStyle: 'none', margin: '16px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
              {past.map((e) => <EventRow key={e.slug} e={e} />)}
            </ul>
          </details>
        </div>
      </section>
    </>
  );
}
