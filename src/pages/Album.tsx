import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useContent } from '../content/ContentContext';
import { Lightbox } from '../components/Lightbox';
import { PageHead } from '../components/PageHead';
import { Icon } from '../components/Icon';
import { Photo } from '../components/Photo';
import { Seo } from '../components/Seo';
import NotFound from './NotFound';
import s from './Album.module.css';
import { SectionArtwork } from '../components/artwork';

function youtubeEmbed(url: string): string | null {
  const m = url.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null;
}

export default function Album() {
  const { galleries } = useContent();
  const { slug } = useParams();
  const g = galleries.find((x) => x.slug === slug);
  const [idx, setIdx] = useState<number | null>(null);
  if (!g) return <NotFound />;
  const photos: (string | undefined)[] = g.photos.length ? g.photos : Array.from({ length: g.photoCount ?? 12 }, () => undefined);
  const title = `${g.title} ${g.year}`;
  const video = g.videoUrl ? youtubeEmbed(g.videoUrl) : null;
  return (
    <>
      <Seo path={`/media/${g.slug}`} title={title} description={`Photos from the Brahmin Samaj of Ontario ${title}.`} />
      <PageHead trail={[{ label: 'Media', to: '/media' }, { label: title }]} title={title} intro={`${photos.length} photos · Select any photo to see it full size.`} />
      <section aria-label="Photos" className="cultural-section" style={{ padding: '64px 0 112px' }}>
        <SectionArtwork scene="media" />
        <div className="wrap">
          {g.downloadUrl && (
            <div className="row" style={{ justifyContent: 'flex-end', marginBottom: 24 }}>
              <a className="btn btn-primary" href={g.downloadUrl} target="_blank" rel="noopener noreferrer" aria-label={`Download the ${title} album (opens in a new tab)`}>
                <Icon name="download" size={18} /> Download album
              </a>
            </div>
          )}
          {video && <div style={{ aspectRatio: '16 / 9', marginBottom: 24, borderRadius: 18, overflow: 'hidden' }}><iframe src={video} title={`${title} video`} allowFullScreen loading="lazy" style={{ border: 0, width: '100%', height: '100%' }} /></div>}
          <ul className={s.grid}>
            {photos.map((p, k) => (
              <li key={k} className={k === 0 ? s.big : k === 5 ? s.tall : k === 7 ? s.wide : undefined}>
                <button type="button" className={s.btn} onClick={() => setIdx(k)} aria-label={`Open photo ${k + 1} of ${photos.length}`}>
                  <Photo src={p} alt="" label={`Photo ${k + 1}`} className="zoom" style={{ width: '100%', height: '100%', fontSize: 14 }} />
                </button>
              </li>
            ))}
          </ul>
          <div className="row" style={{ justifyContent: 'space-between', marginTop: 48 }}>
            <Link className="btn btn-outline" to="/media">All albums</Link>
            <Link className="btn btn-outline" to="/contact-us?topic=Other">Ask to remove a photo</Link>
          </div>
        </div>
      </section>
      {idx !== null && <Lightbox title={title} photos={photos} index={idx} onIndex={setIdx} onClose={() => setIdx(null)} />}
    </>
  );
}
