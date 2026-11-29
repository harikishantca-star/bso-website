import { Link } from 'react-router-dom';
import { useContent } from '../content/ContentContext';
import { PageHead } from '../components/PageHead';
import { Photo } from '../components/Photo';
import { Seo } from '../components/Seo';
import { PhotoHalo, SectionArtwork } from '../components/artwork';

const VALUES = [
  ['Foster Our Culture', 'We help first-generation Canadians of Brahmin lineage understand, keep and experience their culture.'],
  ['Protect Our Heritage', 'The samaj was founded so Brahmins could share their culture and heritage with one another, and it still is.'],
  ['Practice Unity', 'We help families who have just arrived adjust to life in Canada, and we work toward common goals as one community.'],
  ['Create Fun', 'Picnics, cooking competitions, garba nights, children’s events, Diwali dinners and religious ceremonies. Members of all ages can take part.'],
] as const;

export default function About() {
  const { site } = useContent();
  const p = site.president;
  const years = new Date().getFullYear() - site.founded;
  return (
    <>
      <Seo path="/about-us" title="About Us" description={`Founded in ${site.founded}, the Brahmin Samaj of Ontario helps Brahmin families in the GTA keep their culture and helps newcomers settle.`} />
      <PageHead trail={[{ label: 'About Us' }]} title={`${years} years of the samaj in Ontario`}
        intro={`The Brahmin Samaj of Ontario was founded in ${site.founded} in the Toronto area, so Brahmin families could live their culture and heritage in community rather than alone.`} />

      <section aria-labelledby="hist-h" className="section cultural-section">
        <SectionArtwork scene="history" />
        <div className="wrap split">
          <Photo src={site.historyPhoto} alt="Archive photo of an early BSO gathering" label="Early BSO gathering, from the samaj archive" style={{ aspectRatio: '4 / 3', borderRadius: 22 }} />
          <div className="stack">
            <h2 id="hist-h">Our history</h2>
            <p className="lede">In {site.founded}, Brahmin families in the Toronto area founded the samaj so they could express their culture together instead of in isolation. It has served as a resource for first-generation Canadians of Brahmin lineage ever since.</p>
            <p className="lede">Today the samaj is run by an elected volunteer committee and serves member families across the Greater Toronto Area.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="val-h" className="cultural-section" style={{ paddingBottom: 96 }}>
        <SectionArtwork scene="values" />
        <div className="wrap">
          <h2 id="val-h" style={{ marginBottom: 28 }}>What the samaj does</h2>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, borderBottom: '1px solid var(--color-border)' }}>
            {VALUES.map(([t, d]) => (
              <li key={t} style={{ display: 'flex', flexWrap: 'wrap', gap: '12px 48px', alignItems: 'baseline', padding: '34px 0', borderTop: '1px solid var(--color-border)' }}>
                <h3 style={{ flex: '1 1 340px', fontSize: 'clamp(30px, 3.4vw, 40px)', color: 'var(--color-primary)' }}>{t}</h3>
                <p className="lede" style={{ flex: '1.4 1 420px' }}>{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="president" aria-labelledby="pm-h" className="section section--sand">
        <div className="wrap split" style={{ alignItems: 'flex-start' }}>
          <PhotoHalo style={{ flex: '0 1 340px', minWidth: 240 }}><Photo src={p.photo} alt={`Portrait of ${p.name}, President`} label={p.name} style={{ width: '100%', aspectRatio: '4 / 5', borderRadius: 22 }} /></PhotoHalo>
          <div className="stack" style={{ flexGrow: 1.4 }}>
            <h2 id="pm-h">The President’s message</h2>
            <p className="muted" style={{ fontSize: 17 }}><strong style={{ color: 'var(--color-text-primary)' }}>{p.name}</strong> · President, {p.term}</p>
            <blockquote style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 'clamp(24px, 2.6vw, 30px)', lineHeight: 1.3, color: 'var(--color-primary)' }}>“{p.opening}”</blockquote>
            {p.message ? p.message.split('\n\n').map((para) => <p key={para.slice(0, 20)} className="lede">{para}</p>)
              : <p className="dashed-box lede">{p.summary}</p>}
            <Link className="btn btn-primary" to="/about-us/committee" style={{ alignSelf: 'flex-start' }}>Meet the Committee</Link>
          </div>
        </div>
      </section>
    </>
  );
}
