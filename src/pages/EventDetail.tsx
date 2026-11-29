import { Link, useParams } from 'react-router-dom';
import { useContent } from '../content/ContentContext';
import { eventStatus, longDate, mapLink, timeRange, toIcs } from '../lib/events';
import { registerTarget, StatusBadge } from '../components/EventCard';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Icon } from '../components/Icon';
import { Photo } from '../components/Photo';
import { Seo } from '../components/Seo';
import NotFound from './NotFound';
import { Silk } from '../components/Silk';
import { SectionArtwork } from '../components/artwork';

function downloadIcs(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = `${name}.ics`; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function EventDetail() {
  const { events, site } = useContent();
  const { slug } = useParams();
  const e = events.find((x) => x.slug === slug);
  if (!e) return <NotFound />;
  const up = eventStatus(e) === 'upcoming';
  const ics = toIcs(e, site.siteUrl);
  const reg = registerTarget(e);
  const tbd = e.venue.toLowerCase().includes('to be announced');
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Event', name: `BSO ${e.title}`,
    ...(e.date ? { startDate: e.startTime ? `${e.date}T${e.startTime}` : e.date } : {}),
    ...(e.date && e.endTime ? { endDate: `${e.date}T${e.endTime}` } : {}),
    eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: { '@type': 'Place', name: e.venue, address: e.address },
    organizer: { '@type': 'Organization', name: site.name, url: site.siteUrl },
  };

  return (
    <>
      <Seo path={`/events/${e.slug}`} title={e.title} description={`${e.title}: ${longDate(e)}${e.startTime ? `, ${timeRange(e)}` : ''} at ${e.venue}. For paid BSO members.`} jsonLd={jsonLd} />
      <section className="pagehead silk">
        <Silk />
        <SectionArtwork scene="pagehead" reveal={false} />
        <div className="wrap" style={{ paddingBottom: 56 }}>
          <Breadcrumbs trail={[{ label: 'Events', to: '/events' }, { label: e.title }]} />
          <div className="split" style={{ alignItems: 'stretch', gap: '36px 56px' }}>
            <div className="stack" style={{ justifyContent: 'center', flexGrow: 1.2 }}>
              <StatusBadge e={e} />
              <h1 style={{ maxWidth: '14ch' }}>{e.title}</h1>
              {e.description && <p>{e.description}</p>}
              <div className="row">
                {up ? (<>
                  {reg.external
                    ? <a className="btn btn-primary" href={reg.href} target="_blank" rel="noopener noreferrer">Register for this event<span className="sr-only"> (opens in a new tab)</span></a>
                    : <Link className="btn btn-primary" to={reg.href}>Register for this event</Link>}
                  {ics && <button type="button" className="btn btn-ghost-light" onClick={() => downloadIcs(e.slug, ics)}><Icon name="calendar" />Add to calendar</button>}
                </>) : (<>
                  <Link className="btn btn-light" to="/events">See upcoming events</Link>
                  <Link className="btn btn-ghost-light" to="/media">Browse photo albums</Link>
                </>)}
              </div>
            </div>
            <Photo src={e.image} alt={`${e.title} at ${e.venue}`} label={`${e.title}, ${e.date?.slice(0, 4) ?? 'event photo'}`} dark style={{ minHeight: 360, borderRadius: 24 }} />
          </div>
        </div>
        <div className="bandhani strip" aria-hidden="true" />
      </section>

      <section aria-labelledby="facts-h" className="section cultural-section">
        <SectionArtwork scene="facts" />
        <div className="wrap split" style={{ alignItems: 'flex-start' }}>
          <div className="stack" style={{ gap: 22 }}>
            <h2 id="facts-h">When and where</h2>
            <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'minmax(90px, 140px) 1fr', gap: '18px 20px', fontSize: 19 }}>
              <dt style={{ fontWeight: 700 }}>Date</dt><dd style={{ margin: 0 }}>{longDate(e)}</dd>
              {e.startTime && <><dt style={{ fontWeight: 700 }}>Time</dt><dd style={{ margin: 0 }}>{timeRange(e)}</dd></>}
              <dt style={{ fontWeight: 700 }}>Venue</dt><dd style={{ margin: 0 }}>{e.venue}</dd>
              <dt style={{ fontWeight: 700 }}>Address</dt><dd style={{ margin: 0 }}>{e.address}</dd>
              <dt style={{ fontWeight: 700 }}>Who</dt><dd style={{ margin: 0 }}>{e.membersOnly ? 'Paid BSO members and their families' : 'Everyone welcome'}</dd>
            </dl>
            {e.membersOnly && (
              <div role="note" className="note">
                <Icon name="info" size={22} /><span>All BSO events are for paid members only. <Link to="/get-involved/memberships">Check or renew your membership</Link> before you come.</span>
              </div>
            )}
          </div>
          {!tbd && (
            <div className="stack" style={{ gap: 14 }}>
              <div role="img" aria-label={`Map of ${e.venue}, ${e.address}`} style={{ aspectRatio: '4 / 3', borderRadius: 22, backgroundColor: 'var(--color-surface-secondary)', backgroundImage: 'linear-gradient(var(--color-border) 2px, transparent 2px), linear-gradient(90deg, var(--color-border) 2px, transparent 2px)', backgroundSize: '56px 56px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, color: 'var(--color-primary)' }}>
                  <Icon name="pin" size={44} stroke={2} /><span style={{ background: 'var(--color-surface)', padding: '4px 10px', borderRadius: 8, fontSize: 15, fontWeight: 700, color: 'var(--color-primary-hover)' }}>{e.venue}</span>
                </span>
              </div>
              <a className="btn btn-outline" href={mapLink(e)} target="_blank" rel="noopener noreferrer" style={{ alignSelf: 'flex-start' }}>Get directions<span className="sr-only"> (opens Google Maps in a new tab)</span></a>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
