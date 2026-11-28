import { Link } from 'react-router-dom';
import type { Gallery } from '../content/types';
import { Icon } from './Icon';
import { Photo } from './Photo';

export function GalleryGrid({ albums }: { albums: Gallery[] }) {
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))', gap: 22 }}>
      {albums.map((a) => (
        <li key={a.slug}>
          <Link className="card" to={`/media/${a.slug}`} style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', height: '100%' }}>
            <div style={{ overflow: 'hidden', aspectRatio: '4 / 3' }}>
              <Photo src={a.cover ?? a.photos[0]} alt="" label={`${a.title} ${a.year}`} className="zoom" style={{ height: '100%' }} />
            </div>
            <div style={{ padding: '18px 20px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <h3 style={{ fontSize: 23 }}>{a.title}</h3>
              <Icon name="arrowRight" size={22} stroke={2.4} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
