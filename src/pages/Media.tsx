import { Link } from 'react-router-dom';
import { useContent } from '../content/ContentContext';
import { GalleryGrid } from '../components/GalleryGrid';
import { PageHead } from '../components/PageHead';
import { Seo } from '../components/Seo';
import { SectionArtwork } from '../components/artwork';

export default function Media() {
  const { galleries } = useContent();
  const years = [...new Set(galleries.map((g) => g.year))].sort((a, b) => b - a);
  return (
    <>
      <Seo path="/media" title="Media" description="Photo albums from Brahmin Samaj of Ontario gatherings: garba, havan, picnics and Diwali, newest first." />
      <PageHead trail={[{ label: 'Media' }]} title="Photo albums from samaj gatherings" intro="Every garba, havan, picnic and Diwali night, newest first. Open an album to see the full set." />
      <div className="cultural-section">
      <SectionArtwork scene="media" />
      {years.map((y) => {
        const list = galleries.filter((g) => g.year === y);
        return (
          <section key={y} aria-labelledby={`y-${y}`} style={{ paddingTop: 80 }}>
            <div className="wrap stack" style={{ gap: 26 }}>
              <div className="row" style={{ alignItems: 'baseline', gap: 16, borderBottom: '1px solid var(--color-border)', paddingBottom: 14 }}>
                <h2 id={`y-${y}`} style={{ fontSize: 'clamp(48px, 6vw, 64px)', lineHeight: 1, color: 'var(--color-primary)' }}>{y}</h2>
                <span className="muted" style={{ fontSize: 18 }}>{list.length === 1 ? '1 album' : `${list.length} albums`}</span>
              </div>
              <GalleryGrid albums={list} />
            </div>
          </section>
        );
      })}
      <div style={{ height: 96 }} />
      </div>
      <section style={{ padding: '0 0 112px' }}>
        <div className="wrap">
          <div className="row" style={{ alignItems: 'center', justifyContent: 'space-between', gap: '16px 32px', padding: '28px 32px', borderRadius: 20, background: 'var(--color-surface-secondary)' }}>
            <p style={{ maxWidth: '62ch' }}>See yourself or your child in a photo you would like taken down? Tell us which album and we will remove it.</p>
            <Link className="btn btn-outline" to="/contact-us?topic=Other">Ask to remove a photo</Link>
          </div>
        </div>
      </section>
    </>
  );
}
