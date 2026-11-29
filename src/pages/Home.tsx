import { useId } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../content/ContentContext';
import { splitEvents } from '../lib/events';
import { buyLabel, cad } from '../lib/price';
import { EventCard } from '../components/EventCard';
import { CommitteeCarousel } from '../components/CommitteeCarousel';
import { Icon } from '../components/Icon';
import { PayLink } from '../components/PayLink';
import { Photo } from '../components/Photo';
import { Seo } from '../components/Seo';
import { Silk } from '../components/Silk';
import { SponsorGrid } from '../components/SponsorGrid';
import { HeritageDivider, HeritageWave, LotusOrnament, PhotoHalo, SectionArtwork } from '../components/artwork';
import { track } from '../lib/analytics';
import s from './Home.module.css';

/** The samaj's founding seal: the year at the centre, "Established … · Greater Toronto Area" round the rim. */
function HeritageSeal({ year }: { year: number }) {
  const ring = useId();
  return (
    <svg className={s.seal} viewBox="0 0 120 120" role="img" aria-label={`Established ${year}, Greater Toronto Area`}>
      <circle cx="60" cy="60" r="57" className={s.sealRim} />
      <circle cx="60" cy="60" r="39" className={s.sealInner} />
      <path id={ring} d="M60 60 m-48 0 a48 48 0 1 1 96 0 a48 48 0 1 1 -96 0" fill="none" />
      <text className={s.sealRing} aria-hidden="true">
        <textPath href={`#${ring}`} textLength="296" lengthAdjust="spacing">ESTABLISHED {year} · GREATER TORONTO AREA ·</textPath>
      </text>
      <g className={s.sealDots} aria-hidden="true">
        <circle cx="60" cy="38.5" r="1.7" /><circle cx="56.5" cy="42" r="1.7" /><circle cx="63.5" cy="42" r="1.7" /><circle cx="60" cy="45.5" r="1.7" />
      </g>
      <text x="60" y="71" textAnchor="middle" className={s.sealYear} aria-hidden="true">{year}</text>
    </svg>
  );
}

export default function Home() {
  const { events, pricing, site, sponsors } = useContent();
  const { upcoming, past } = splitEvents(events);
  const next = upcoming.slice(0, 3);
  const family = pricing.memberships.find((t) => t.id === 'family') ?? pricing.memberships[0];
  const lastYear = past[0]?.date?.slice(0, 4);
  const yearPast = past.filter((e) => e.date?.startsWith(lastYear ?? ''));
  const pastThatYear = yearPast.length;
  const top = sponsors.filter((sp) => sp.tier === 'title-platinum' || sp.tier === 'diamond');
  const p = site.president;

  return (
    <>
      <Seo path="/" title="Home" description="Brahmin Samaj of Ontario: a home for Brahmin families across the Greater Toronto Area since 1971. Events, membership, sponsorship and volunteering." />

      <section aria-labelledby="hero-h" className={s.hero}>
        <div className={`cultural-section ${s.introBand}`}>
        <SectionArtwork scene="hero" reveal={false} />
        <div className={s.intro}>
          <LotusOrnament className={s.lotus} motion="grow" opacity={0.85} accentOpacity={1} />
          <div className={s.crest}>
            <span className={s.flourish} aria-hidden="true" />
            <HeritageSeal year={site.founded} />
            <span className={`${s.flourish} ${s.flourishEnd}`} aria-hidden="true" />
          </div>
          <h1 id="hero-h" className={s.headline}>
            <span>Rooted in tradition.</span> <span className={s.headlineQuiet}>United in community.</span>
          </h1>
          <div className={s.lead}>
            <p>A home for Brahmin families across the GTA, since {site.founded}.</p>
            <p className={s.tagline}>{site.tagline}</p>
          </div>
          <div className={s.actions}>
            <div className={`row ${s.buttons}`}>
              <Link className="btn btn-primary" to="/get-involved/memberships" onClick={() => track('Become a Member', { from: 'hero' })}>Become a Member</Link>
              <Link className="btn btn-outline" to="/events">Explore Upcoming Events</Link>
            </div>
            {family && <p className={s.price}>{family.name} membership · <strong>{cad(family.priceCad)}/year</strong></p>}
          </div>
        </div>
        </div>
        <CommitteeCarousel />
        <HeritageWave className={s.wave} opacity={0.32} accentOpacity={0.7} />
      </section>

      <section aria-labelledby="mission-h" className={`cultural-section ${s.mission}`}>
        <SectionArtwork scene="mission" />
        <div className="wrap split">
          <p aria-hidden="true" className={s.year}>{site.founded}</p>
          <div className="stack" style={{ gap: 22 }}>
            <h2 id="mission-h">Our culture, our heritage and each other, kept close for {new Date().getFullYear() - site.founded} years</h2>
            <p className="lede">The Brahmin Samaj of Ontario began in Toronto so Brahmin families could share their culture together, not in isolation. Today it helps first-generation Canadians keep their traditions alive, and helps families who have just arrived find their footing.</p>
            <div className="row" style={{ marginTop: 6 }}>
              <Link className="btn btn-primary" to="/about-us/committee">Meet the Committee</Link>
              <Link className="btn btn-outline" to="/about-us">About Us</Link>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap"><HeritageDivider className={s.divider} variant="lotus" opacity={0.55} accentOpacity={0.85} /></div>

      <section aria-labelledby="pres-h" className="section cultural-section">
        <SectionArtwork scene="president" />
        <div className="wrap split" style={{ alignItems: 'center' }}>
          <PhotoHalo className={s.portrait}><Photo src={p.photo} alt={`Portrait of ${p.name}, President`} label={p.name} className={s.portraitImg} /></PhotoHalo>
          <div className="stack" style={{ gap: 22, flexGrow: 1.4 }}>
            <h2 id="pres-h">A welcome from our President</h2>
            <blockquote className={s.quote}>“{p.opening}”</blockquote>
            <p className="lede">{p.summary}</p>
            <div className="row" style={{ alignItems: 'center', gap: 16 }}>
              <p className="muted" style={{ fontSize: 17 }}><strong style={{ color: 'var(--color-text-primary)' }}>{p.name}</strong> · President, {p.term}</p>
              <Link to="/about-us#president" style={{ fontWeight: 700, fontSize: 17 }}>Read the full message</Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="events-h" className="section section--sand cultural-section">
        <SectionArtwork scene="events" />
        <div className="wrap">
          <div className="section-head">
            <h2 id="events-h">Coming up at the samaj</h2>
            <Link className="btn btn-outline" to="/events">See all events</Link>
          </div>
          <p className={s.members}><Icon name="lock" size={22} /> All BSO events are for paid members only. <Link to="/get-involved/memberships">Renew or join</Link></p>
          <div className={s.events}>
            {next.map((e) => <EventCard key={e.slug} e={e} />)}
            {next.length < 3 && past.length > 0 && (
              <Link className={`card silk ${s.pastCard}`} to="/events#past">
                <Silk />
                <h3>{pastThatYear === 1 ? 'One gathering' : `${pastThatYear} gatherings`} in {lastYear}, from the {yearPast.at(-1)?.title} to {yearPast[0]?.title}</h3>
                <span>See past events →</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="spons-h" className="section cultural-section">
        <SectionArtwork scene="sponsors" />
        <div className="wrap">
          <div className="section-head">
            <div className="stack" style={{ gap: 12, maxWidth: 640 }}>
              <h2 id="spons-h">Our Title Platinum and Diamond sponsors</h2>
              <p className="lede muted">Local businesses and families who carry the season.</p>
            </div>
            <Link className="btn btn-outline" to="/get-involved/sponsorship">Become a sponsor</Link>
          </div>
          <SponsorGrid sponsors={top} />
        </div>
      </section>

      <section aria-labelledby="join-h" className={`bandhani silk ${s.joinWrap}`}>
        <Silk />
        <div className="wrap">
          <div className={`silk ${s.join}`}>
            <Silk />
            <div className="stack" style={{ gap: 16, flex: '1 1 380px' }}>
              <h2 id="join-h">Join the samaj for the year</h2>
              <p>Membership is what lets you and your family into every BSO event. It takes about two minutes and is paid on Square.</p>
            </div>
            <div className={s.tiers}>
              {pricing.memberships.map((t) => (
                <div key={t.id} className={s.tier}>
                  <h3>{t.name}</h3>
                  <p style={{ lineHeight: 1 }}><span className={s.amount}>{cad(t.priceCad)}</span> <span className="muted">a year</span></p>
                  <PayLink href={t.paymentUrl} event="Membership click" label={t.name}>{buyLabel('membership', t).replace(' membership', '')}</PayLink>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
