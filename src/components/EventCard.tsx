import { Link } from 'react-router-dom';
import type { BsoEvent } from '../content/types';
import { dateTile, eventStatus, longDate, timeRange } from '../lib/events';
import s from './EventCard.module.css';

export function StatusBadge({ e }: { e: BsoEvent }) {
  const up = eventStatus(e) === 'upcoming';
  return <span className={`badge ${up ? 'badge--up' : 'badge--ended'}`}>{up ? 'Upcoming' : 'Ended'}</span>;
}

function DateTile({ e }: { e: BsoEvent }) {
  const t = dateTile(e);
  return (
    <div className={`${s.tile} ${eventStatus(e) === 'ended' ? s.ended : ''}`} aria-hidden="true">
      <span className={s.mon}>{t.mon}</span><span className={s.day}>{t.day}</span>
    </div>
  );
}

export function registerTarget(e: BsoEvent) {
  return e.registerUrl ? { href: e.registerUrl, external: true } : { href: `/events/registration?event=${e.slug}`, external: false };
}

/** Compact card used on the home page. */
export function EventCard({ e }: { e: BsoEvent }) {
  const when = [longDate(e), timeRange(e)].filter(Boolean).join(' · ');
  return (
    <Link to={`/events/${e.slug}`} className={`card ${s.card}`}>
      <div className={s.cardTop}>
        <DateTile e={e} />
        <div className="stack" style={{ gap: 8, minWidth: 0 }}>
          <StatusBadge e={e} />
          <h3>{e.title}</h3>
        </div>
      </div>
      <dl className={s.dl}>
        <dt>When</dt><dd>{when}</dd>
        <dt>Where</dt><dd>{e.venue}</dd>
      </dl>
      <span className={s.more}>Details and registration →</span>
    </Link>
  );
}

/** Full-width row used on the Events page. */
export function EventRow({ e }: { e: BsoEvent }) {
  const up = eventStatus(e) === 'upcoming';
  const reg = registerTarget(e);
  return (
    <li className={`card ${s.row}`}>
      <DateTile e={e} />
      <div className={s.body}>
        <div className={s.titleRow}><h3>{e.title}</h3><StatusBadge e={e} /></div>
        <p style={{ fontSize: 17 }}><strong>{e.venue}</strong> · {e.address}</p>
        <p className="muted" style={{ fontSize: 17 }}>{[longDate(e), timeRange(e)].filter(Boolean).join(' · ')}</p>
      </div>
      <div className={s.actions}>
        <Link className="btn btn-outline" to={`/events/${e.slug}`}>{up ? 'Details' : 'View event'}<span className="sr-only">: {e.title}</span></Link>
        {up && (reg.external
          ? <a className="btn btn-primary" href={reg.href} target="_blank" rel="noopener noreferrer">Register<span className="sr-only"> for {e.title} (opens in a new tab)</span></a>
          : <Link className="btn btn-primary" to={reg.href}>Register<span className="sr-only"> for {e.title}</span></Link>)}
      </div>
    </li>
  );
}
