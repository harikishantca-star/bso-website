import { Link } from 'react-router-dom';
import type { CommitteeMember } from '../content/types';
import s from './CommitteeMemberCard.module.css';

/**
 * A committee portrait in the site's standard 4:5 frame. Photos fill the frame from the top third,
 * where faces sit in head-and-shoulders portraits, so nothing is stretched and faces stay whole.
 */
export function Portrait({ m, eager, className = '' }: { m: CommitteeMember; eager?: boolean; className?: string }) {
  return (
    <div className={`${s.portrait} ${className}`}>
      {m.photo
        ? <img src={m.photo} alt={`Portrait of ${m.name}, ${m.role}`} loading={eager ? 'eager' : 'lazy'} decoding="async" />
        : <span className={s.initials} role="img" aria-label={`${m.name} (no photo yet)`}>{initials(m.name)}</span>}
    </div>
  );
}

const initials = (name: string) => name.replace(/^(Dr|Mr|Mrs|Ms)\.?\s+/i, '').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

/** One member of the committee. Executive cards carry a gold frame and a direct contact action. */
export function CommitteeMemberCard({ m, featured, eager, onOpen }: { m: CommitteeMember; featured?: boolean; eager?: boolean; onOpen: () => void }) {
  return (
    <article className={`${s.card} ${featured ? s.featured : ''}`}>
      <button type="button" className={s.open} onClick={onOpen} aria-label={`View profile of ${m.name}, ${m.role}`}>
        <Portrait m={m} eager={eager} />
      </button>
      <div className={s.body}>
        <h3 className={s.name}>{m.name}</h3>
        <p className={s.role}>{m.role}</p>
        <span className={s.rule} aria-hidden="true" />
        <div className={s.actions}>
          <button type="button" className={s.profileBtn} onClick={onOpen}>
            View profile<span className="sr-only"> of {m.name}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 7l5 5-5 5" /></svg>
          </button>
          {featured && <Link className={s.contact} to="/contact-us?topic=Other">Contact via the Samaj<span className="sr-only"> about {m.name}</span></Link>}
        </div>
      </div>
    </article>
  );
}
