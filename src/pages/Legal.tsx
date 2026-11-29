import { useContent } from '../content/ContentContext';
import { PageHead } from '../components/PageHead';
import { Seo } from '../components/Seo';
import { SectionArtwork } from '../components/artwork';

export default function Legal({ doc }: { doc: 'disclaimer' | 'privacy' }) {
  const { legal } = useContent();
  const d = legal[doc];
  const path = doc === 'disclaimer' ? '/website-disclaimer' : '/privacy-policy';
  const slug = (t: string) => t.toLowerCase().replace(/[^a-z]+/g, '-');
  return (
    <>
      <Seo path={path} title={d.title} description={d.intro} />
      <PageHead trail={[{ label: d.title }]} title={d.title} intro={d.intro} />
      <div className="cultural-section">
      <SectionArtwork scene="legal" />
      <div className="wrap" style={{ display: 'flex', flexWrap: 'wrap', gap: '40px 72px', padding: '64px var(--gutter) 112px', alignItems: 'flex-start' }}>
        <nav aria-label="On this page" style={{ flex: '0 1 280px', position: 'sticky', top: 110 }}>
          <h2 style={{ fontFamily: 'var(--font-body)', fontSize: 16, fontWeight: 700, color: 'var(--color-text-secondary)', marginBottom: 8 }}>On this page</h2>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {d.sections.map(([t]) => <li key={t}><a href={`#${slug(t)}`} onClick={(e) => { e.preventDefault(); document.getElementById(slug(t))?.scrollIntoView(); }} style={{ display: 'flex', minHeight: 40, alignItems: 'center', fontWeight: 600 }}>{t}</a></li>)}
          </ul>
          <p className="muted" style={{ marginTop: 20, fontSize: 15 }}>Last updated November 2026</p>
        </nav>
        <article style={{ flex: '1 1 560px', minWidth: 0 }}>
          {d.sections.map(([t, ps]) => (
            <section key={t} id={slug(t)} style={{ padding: '32px 0', borderTop: '1px solid var(--color-border)' }}>
              <h2 style={{ fontSize: 32, marginBottom: 14 }}>{t}</h2>
              {ps.map((p) => <p key={p.slice(0, 24)} className="lede" style={{ marginBottom: 14, maxWidth: '68ch' }}>{p}</p>)}
            </section>
          ))}
        </article>
      </div>
      </div>
    </>
  );
}
