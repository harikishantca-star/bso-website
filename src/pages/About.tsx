import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import '@fontsource/rozha-one/devanagari-400.css'; // the ॐ; only downloaded where the glyph is shown
import { useContent } from '../content/ContentContext';
import { Icon } from '../components/Icon';
import { Lightbox } from '../components/Lightbox';
import { Photo } from '../components/Photo';
import { Seo } from '../components/Seo';
import { Silk } from '../components/Silk';
import {
  CommunityCircle, CulturalBackground, Dandiya, DecorativeCorner, Diya, HeritageArch, HeritageDivider, Kalash, LotusOrnament,
  MandalaDecoration, PaisleyPattern, PeepalLeaf, RangoliPattern, Shankha, TempleBells, TorontoSkyline,
} from '../components/artwork';
import s from './About.module.css';

const PILLARS: { title: string; text: string; art: ReactNode }[] = [
  {
    title: 'Foster Our Culture',
    text: 'We help first-generation Canadians of Brahmin lineage understand, keep and experience their culture.',
    art: <><LotusOrnament className={s.artLotus} filled opacity={0.55} accentOpacity={0.95} /><Diya className={s.artMain} opacity={0.85} accentOpacity={1} motion="flicker" /></>,
  },
  {
    title: 'Protect Our Heritage',
    text: 'The samaj was founded so Brahmins could share their culture and heritage with one another, and it still is.',
    art: <><HeritageArch className={s.artArch} opacity={0.7} accentOpacity={1} /><Kalash className={s.artKalash} opacity={0.8} accentOpacity={1} /></>,
  },
  {
    title: 'Practice Unity',
    text: 'We help families who have just arrived adjust to life in Canada, and we work toward common goals as one community.',
    art: <CommunityCircle className={s.artMain} opacity={0.8} accentOpacity={1} />,
  },
  {
    title: 'Create Fun',
    text: 'Picnics, cooking competitions, garba nights, children’s events, Diwali dinners and religious ceremonies. Members of all ages can take part.',
    art: <><RangoliPattern className={s.artRangoli} opacity={0.35} accentOpacity={0.8} /><Dandiya className={s.artMain} opacity={0.85} accentOpacity={1} /></>,
  },
];

/** Marks an element once it first scrolls into view, so its CSS entrance can play. */
function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    if (!('IntersectionObserver' in window)) { setInView(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setInView(true); io.disconnect(); } }, { rootMargin: '0px 0px -10% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [inView]);
  return [ref, inView ? '' : undefined] as const;
}

/** A gold rule with a small lotus at its centre; `line` draws itself in on first view. */
function GoldRule({ className = '' }: { className?: string }) {
  return (
    <span className={`${s.goldRule} ${className}`} aria-hidden="true">
      <i /><LotusOrnament className={s.goldRuleLotus} color="var(--color-accent-hover)" opacity={0.9} accentOpacity={1} /><i />
    </span>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className={s.eyebrow}><span aria-hidden="true" />{children}<span aria-hidden="true" /></p>;
}

export default function About() {
  const { site } = useContent();
  const p = site.president;
  const founded = site.founded;
  const thisYear = new Date().getFullYear();
  const years = thisYear - founded;
  const [open, setOpen] = useState(false);

  // The archive photo is shown whole: its frame takes the file's own proportions once it has loaded
  // (the current panorama is about 7:2, used until then so the page does not jump).
  const imgRef = useRef<HTMLImageElement>(null);
  const [ratio, setRatio] = useState('7 / 2');
  const measure = () => { const i = imgRef.current; if (i?.naturalWidth) setRatio(`${i.naturalWidth} / ${i.naturalHeight}`); };
  useEffect(measure, [site.historyPhoto]);

  // The message's closing lines ("With respect and regards," and the President's name) become the
  // signature, word for word; everything before them is the letter.
  const paras = (p.message ?? '').split('\n\n').map((x) => x.trim()).filter(Boolean);
  let sign: string[] = [];
  if (paras.length && paras.at(-1)!.toLowerCase().startsWith(p.name.toLowerCase())) {
    const n = paras.length > 1 && paras.at(-2)!.length < 48 && paras.at(-2)!.endsWith(',') ? 2 : 1;
    sign = paras.splice(paras.length - n, n);
  }

  const [statsRef, statsIn] = useInView<HTMLElement>();
  const [histRef, histIn] = useInView<HTMLElement>();
  const [pillarsRef, pillarsIn] = useInView<HTMLElement>();
  const [presRef, presIn] = useInView<HTMLElement>();

  return (
    <>
      <Seo path="/about-us" title="About Us" description={`Founded in ${founded}, the Brahmin Samaj of Ontario helps Brahmin families in the GTA keep their culture and helps newcomers settle.`} />

      {/* ---------------------------------------------------------------- Hero: the community photograph */}
      <section aria-labelledby="about-h" className={`cultural-section ${s.hero}`}>
        <CulturalBackground className={s.heroArt} reveal={false}>
          <MandalaDecoration className={s.hMandalaL} variant="heritage" opacity={0.16} accentOpacity={0.55} motion="spin" />
          <MandalaDecoration className={s.hMandalaR} variant="floral" opacity={0.13} accentOpacity={0.5} />
          <TempleBells className={s.hBells} opacity={0.42} accentOpacity={0.85} />
          <HeritageArch className={s.hArch} opacity={0.14} accentOpacity={0.45} />
          <PeepalLeaf className={s.hLeaf} opacity={0.16} accentOpacity={0.5} motion="float" />
          <TorontoSkyline className={s.hSkyline} opacity={0.13} accentOpacity={0.4} />
          <LotusOrnament className={s.hLotus} filled opacity={0.14} accentOpacity={0.5} />
        </CulturalBackground>

        <div className={`wrap ${s.heroIntro}`}>
          <div className={s.omRow} aria-hidden="true">
            <i className={s.line} />
            <LotusOrnament className={s.omLotus} opacity={0.75} accentOpacity={1} />
            <span className={s.om}>ॐ</span>
            <LotusOrnament className={s.omLotus} opacity={0.75} accentOpacity={1} />
            <i className={s.line} />
          </div>
          <Eyebrow>Our heritage · Our community</Eyebrow>
          <h1 id="about-h" className={s.heroTitle}>{years} Years of the Samaj in Ontario</h1>
          <p className={s.established}>Established {founded}</p>
        </div>

        <figure className={s.heroFigure}>
          <div className={s.frame}>
            {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
              <DecorativeCorner key={c} corner={c} className={`${s.frameCorner} ${s[`fc_${c}`]}`} opacity={0.6} accentOpacity={1} />
            ))}
            {site.historyPhoto
              ? <img ref={imgRef} src={site.historyPhoto} onLoad={measure} alt={`Members of the Brahmin Samaj of Ontario gathered together, from the samaj archive`}
                  className={s.heroPhoto} style={{ aspectRatio: ratio }} loading="eager" decoding="async" />
              : <Photo alt="Archive photo of an early BSO gathering" label="Early BSO gathering, from the samaj archive" className={s.heroPhoto} style={{ aspectRatio: '3 / 1' }} />}
          </div>
          <figcaption className={s.caption}>
            <span className={s.captionText}>
              <span className={s.captionDot} aria-hidden="true" />
              <strong>Celebrating Our Heritage</strong>
              <span className={s.captionSep} aria-hidden="true" />
              <span>{founded}–{thisYear} · {years} Years of Community</span>
            </span>
            {site.historyPhoto && (
              <button type="button" className={s.fullBtn} onClick={() => setOpen(true)}>
                <Icon name="expand" size={18} /> View full size
              </button>
            )}
          </figcaption>
        </figure>
      </section>

      {/* ---------------------------------------------------------------- Heritage statistics */}
      <section ref={statsRef} data-in={statsIn} aria-label="The samaj at a glance" className={s.stats}>
        <ul className={`wrap ${s.statList}`}>
          {[
            [String(founded), 'Established'],
            [`${years} Years`, 'Celebrating Our Heritage'],
            ['Greater Toronto Area', 'Our Community'],
            ['Volunteer-Led', 'Our Organization'],
          ].map(([big, small]) => (
            <li key={small}><strong>{big}</strong><span>{small}</span></li>
          ))}
        </ul>
        <HeritageDivider className={s.statsBorder} variant="rangoli" opacity={0.35} accentOpacity={0.9} />
      </section>

      {/* ---------------------------------------------------------------- Our history */}
      <section ref={histRef} data-in={histIn} aria-labelledby="hist-h" className={`cultural-section ${s.history}`}>
        <CulturalBackground>
          <PaisleyPattern className={s.histPaisley} opacity={0.08} accentOpacity={0.3} />
        </CulturalBackground>
        <div className={`wrap ${s.histGrid}`}>
          <div className={s.yearPanel} aria-hidden="true">
            <HeritageArch className={s.yearArch} opacity={0.2} accentOpacity={0.7} />
            <PeepalLeaf className={s.yearLeafL} opacity={0.22} accentOpacity={0.7} />
            <PeepalLeaf className={s.yearLeafR} opacity={0.22} accentOpacity={0.7} />
            <span className={s.yearLabel}>Where Our Journey Began</span>
            <span className={s.year}>{founded}</span>
            <GoldRule />
          </div>
          <div className={s.histText}>
            <Eyebrow>Our story</Eyebrow>
            <h2 id="hist-h">Our History</h2>
            <p className="lede">In {founded}, Brahmin families in the Toronto area founded the samaj so they could express their culture together instead of in isolation. It has served as a resource for first-generation Canadians of Brahmin lineage ever since.</p>
            <HeritageDivider className={s.histDivider} variant="diamond" opacity={0.4} accentOpacity={1} />
            <p className="lede">Today the samaj is run by an elected volunteer committee and serves member families across the Greater Toronto Area.</p>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- Four pillars */}
      <section ref={pillarsRef} data-in={pillarsIn} aria-labelledby="val-h" className={`cultural-section ${s.pillars}`}>
        <CulturalBackground>
          <RangoliPattern className={s.pRangoliL} opacity={0.12} accentOpacity={0.4} />
          <RangoliPattern className={s.pRangoliR} opacity={0.1} accentOpacity={0.35} motion="float" />
        </CulturalBackground>
        <div className="wrap">
          <header className={s.centerHead}>
            <Eyebrow>What brings us together</Eyebrow>
            <h2 id="val-h">Our Four Pillars</h2>
            <p className={s.subhead}>What the Samaj Does</p>
          </header>
          <ul className={s.cards}>
            {PILLARS.map((pl, i) => (
              <li key={pl.title} className={s.card} style={{ '--i': i } as React.CSSProperties}>
                <DecorativeCorner corner="tl" className={s.cardCorner} opacity={0.5} accentOpacity={1} />
                <DecorativeCorner corner="br" className={`${s.cardCorner} ${s.cardCornerBr}`} opacity={0.5} accentOpacity={1} />
                <div className={s.cardArt} aria-hidden="true">{pl.art}</div>
                <h3>{pl.title}</h3>
                <p>{pl.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------------------------------------------------------------- President's message */}
      <section id="president" ref={presRef} data-in={presIn} aria-labelledby="pm-h" className={`cultural-section ${s.president}`}>
        <CulturalBackground>
          <MandalaDecoration className={s.prMandala} variant="floral" opacity={0.08} accentOpacity={0.3} />
          <Shankha className={s.prShankha} opacity={0.2} accentOpacity={0.6} />
        </CulturalBackground>
        <div className="wrap">
          <header className={s.centerHead}>
            <Eyebrow>A message from our leadership</Eyebrow>
            <h2 id="pm-h">The President’s Message</h2>
            <GoldRule />
          </header>
          <div className={s.prGrid}>
            <aside className={s.prAside} aria-label={`About ${p.name}`}>
              <div className={s.portraitWrap}>
                <MandalaDecoration className={s.portraitMandala} variant="heritage" opacity={0.18} accentOpacity={0.6} />
                <div className={s.portraitFrame}>
                  {p.photo
                    ? <img src={p.photo} alt={`Portrait of ${p.name}, President`} className={s.portrait} loading="lazy" decoding="async" />
                    : <Photo alt={`Portrait of ${p.name}, President`} label={p.name} style={{ width: '100%', aspectRatio: '1 / 1', borderRadius: 16 }} />}
                </div>
              </div>
              <p className={s.prName}>{p.name}</p>
              <p className={s.prRole}>President · {p.term}</p>
              <HeritageDivider className={s.prRule} variant="diamond" opacity={0.4} accentOpacity={1} />
            </aside>

            <div className={s.letter}>
              <blockquote className={s.quote}>
                <svg className={s.quoteMark} viewBox="0 0 48 36" aria-hidden="true"><path d="M0 36V22C0 10 6 2 18 0l2 5C13 8 10 13 10 19h9v17zm28 0V22c0-12 6-20 18-22l2 5c-7 3-10 8-10 14h9v17z" /></svg>
                <p>{p.opening}</p>
              </blockquote>
              <div className={s.body}>
                {paras.length ? paras.map((para, k) => <p key={k}>{para}</p>) : <p>{p.summary}</p>}
              </div>
              <footer className={s.signature}>
                <LotusOrnament className={s.sigLotus} opacity={0.7} accentOpacity={1} />
                <div>
                  {sign.length
                    ? sign.map((line, k) => <p key={k} className={k === sign.length - 1 ? s.sigName : s.sigValediction}>{line}</p>)
                    : <><p className={s.sigName}>{p.name}</p><p className={s.sigValediction}>President, {p.term}</p></>}
                </div>
                <Link className={`btn btn-primary ${s.committeeBtn}`} to="/about-us/committee">
                  Meet the Committee
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>
                </Link>
              </footer>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- Call to action */}
      <section aria-labelledby="cta-h" className={`silk ${s.cta}`}>
        <Silk />
        <CulturalBackground className={s.ctaArt}>
          <MandalaDecoration className={s.ctaMandala} variant="heritage" color="var(--color-accent)" accent="var(--color-accent)" opacity={0.16} accentOpacity={0.32} motion="spin" />
          {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
            <DecorativeCorner key={c} corner={c} className={`${s.ctaCorner} ${s[`cc_${c}`]}`} color="var(--color-accent)" accent="var(--color-accent)" opacity={0.5} accentOpacity={0.9} />
          ))}
        </CulturalBackground>
        <div className={`wrap ${s.ctaInner}`}>
          <HeritageDivider className={s.ctaDivider} variant="lotus" color="var(--color-accent)" accent="var(--color-accent)" opacity={0.7} accentOpacity={1} />
          <h2 id="cta-h">Be Part of Our Continuing Legacy</h2>
          <p>Celebrate our culture, preserve our heritage, and build a stronger community together.</p>
          <div className={`row ${s.ctaBtns}`}>
            <Link className="btn btn-accent" to="/get-involved/memberships">Become a Member</Link>
            <Link className="btn btn-ghost-light" to="/events">Explore Upcoming Events</Link>
          </div>
        </div>
      </section>

      {open && site.historyPhoto && (
        <Lightbox title="Brahmin Samaj of Ontario community photograph" photos={[site.historyPhoto]} index={0} onIndex={() => {}} onClose={() => setOpen(false)} />
      )}
    </>
  );
}
