import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { SectionArtwork } from '../components/artwork';

export default function NotFound() {
  return (
    <section className="cultural-section" style={{ padding: '120px 0 140px' }}>
      <SectionArtwork scene="notfound" reveal={false} />
      <Helmet><title>Page not found · Brahmin Samaj of Ontario</title><meta name="robots" content="noindex" /></Helmet>
      <div className="wrap split">
        <p aria-hidden="true" style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 'clamp(140px, 18vw, 240px)', lineHeight: 0.8, color: 'var(--color-primary)' }}>404</p>
        <div className="stack" style={{ flexGrow: 1.3 }}>
          <h1 style={{ fontSize: 'clamp(36px, 4.4vw, 52px)' }}>This page isn’t here any more</h1>
          <p className="lede">It may have moved when we rebuilt the site. These are the pages most people look for.</p>
          <div className="row">
            <Link className="btn btn-primary" to="/events">Upcoming events</Link>
            <Link className="btn btn-outline" to="/get-involved/memberships">Memberships</Link>
            <Link className="btn btn-outline" to="/">Home</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
