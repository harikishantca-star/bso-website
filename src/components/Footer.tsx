import { Link } from 'react-router-dom';
import { useContent } from '../content/ContentContext';
import { FacebookMark, InstagramMark } from './Icon';
import { Logo } from './Logo';
import { Silk } from './Silk';
import s from './Footer.module.css';
import { SectionArtwork } from './artwork';

export function Footer() {
  const { site } = useContent();
  const year = new Date().getFullYear();
  return (
    <footer className={`${s.footer} silk`}>
      <Silk />
      <SectionArtwork scene="footer" />
      <div className={s.strip} aria-hidden="true" />
      <div className={s.rule} aria-hidden="true" />
      <div className={s.top}>
        <div className={s.brand}>
          <div className={s.mark}><Logo tone="dark" className={s.disc} /><span>Brahmin Samaj<br />of Ontario</span></div>
          <p className={s.tagline}>{site.tagline}</p>
          <p className={s.about}>A volunteer-run non-profit serving Brahmin families in the Greater Toronto Area since {site.founded}.</p>
        </div>
        <nav aria-label="Footer" className={s.col}>
          <h2>Visit</h2>
          <Link to="/about-us">About Us</Link>
          <Link to="/events">Upcoming events</Link>
          <Link to="/media">Photo albums</Link>
          <Link to="/contact-us">Contact Us</Link>
        </nav>
        <nav aria-label="Get involved" className={s.col}>
          <h2>Get involved</h2>
          <Link to="/get-involved/memberships">Memberships</Link>
          <Link to="/get-involved/sponsorship">Sponsorship</Link>
          <Link to="/get-involved/donations">Donations</Link>
          <Link to="/get-involved/volunteer">Volunteer</Link>
        </nav>
        <div className={s.col}>
          <h2>Write to us</h2>
          <a href={`mailto:${site.email}`} style={{ wordBreak: 'break-word' }}>{site.email}</a>
          <div className={s.social}>
            <a href={site.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="BSO on Facebook (opens in a new tab)"><FacebookMark /></a>
            <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="BSO on Instagram (opens in a new tab)"><InstagramMark /></a>
          </div>
        </div>
      </div>
      <div className={s.bottom}>
        <span>© {year} {site.name}. All rights reserved.</span>
        <span className={s.legal}><Link to="/website-disclaimer">Website Disclaimer</Link><Link to="/privacy-policy">Privacy policy</Link></span>
      </div>
    </footer>
  );
}
