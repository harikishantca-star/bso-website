import { Link } from 'react-router-dom';
import type { CommitteeMember } from '../content/types';
import { Photo } from './Photo';

/** Personal contact details show only when the member has approved them in the CMS. */
export function MemberCard({ m }: { m: CommitteeMember }) {
  return (
    <li className="card" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Photo src={m.photo} alt={`Portrait of ${m.name}, ${m.role}`} label={m.name} style={{ aspectRatio: '1 / 1', fontSize: 14 }} />
      <div style={{ padding: '18px 18px 20px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <h3 style={{ fontSize: 23 }}>{m.name}</h3>
        <p style={{ fontSize: 17, fontWeight: 600, color: 'var(--color-primary)' }}>{m.role}</p>
        {m.email ? <a href={`mailto:${m.email}`} style={{ marginTop: 8, fontSize: 16, wordBreak: 'break-word' }}>{m.email}</a>
          : <Link to="/contact-us" style={{ marginTop: 8, fontSize: 16, fontWeight: 600, minHeight: 32, display: 'inline-flex', alignItems: 'center' }}>Contact via the samaj</Link>}
        {m.phone && <a href={`tel:${m.phone}`} style={{ fontSize: 16 }}>{m.phone}</a>}
      </div>
    </li>
  );
}
