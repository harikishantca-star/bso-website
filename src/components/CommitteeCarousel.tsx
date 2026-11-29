import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useContent } from '../content/ContentContext';
import { Icon, PauseIcon, PlayIcon } from './Icon';
import { Lightbox } from './Lightbox';
import { Silk } from './Silk';
import s from './CommitteeCarousel.module.css';

const INTERVAL = 7000;
const SWIPE = 40; // px a finger must travel before it counts as a swipe

const pad = (n: number) => String(n).padStart(2, '0');

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/**
 * One slide's photo and its blurred fill. Both stay hidden until the file has fully loaded, then
 * fade in together, so a large photo never paints in strips on a slow connection.
 */
function SlidePhoto({ src, alt, first }: { src: string; alt: string; first: boolean }) {
  const [ready, setReady] = useState(false);
  const seen = useCallback((img: HTMLImageElement | null) => { if (img?.complete && img.naturalWidth) setReady(true); }, []);
  const r = ready ? s.ready : '';
  return (
    <>
      <img className={`${s.backdrop} ${r}`} src={src} alt="" aria-hidden="true" decoding="async" />
      <img ref={seen} className={`${s.photo} ${r}`} src={src} alt={alt} decoding="async" onLoad={() => setReady(true)}
        loading={first ? 'eager' : 'lazy'} {...(first ? { fetchpriority: 'high' } : {})} />
    </>
  );
}

/**
 * Committee group photos from site.heroSlides (newest first), shown whole: the photo is contained
 * in a fixed frame and a blurred copy of itself fills any space around it, so nobody is cropped
 * and the page never jumps between slides. Advances every 7 s; hover, focus, swipe, the year
 * timeline and the fullscreen view all hold it. Reduced motion starts it paused.
 */
export function CommitteeCarousel() {
  const { site } = useContent();
  const slides = site.heroSlides;
  const n = slides.length;
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [hold, setHold] = useState(false);
  const [viewer, setViewer] = useState<number | null>(null);
  const touchX = useRef<number | null>(null);

  useEffect(() => { if (prefersReducedMotion()) setPaused(true); }, []);

  const go = useCallback((k: number) => {
    setI((cur) => {
      const next = ((k % n) + n) % n;
      if (next !== cur) setPrev(cur);
      return next;
    });
  }, [n]);

  useEffect(() => {
    if (paused || hold || viewer !== null || n < 2) return;
    const t = window.setTimeout(() => go(i + 1), INTERVAL);
    return () => window.clearTimeout(t);
  }, [paused, hold, viewer, i, n, go]);

  // On narrow screens the timeline scrolls sideways: keep the year on show in view, without scrolling the page.
  const timeline = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = timeline.current;
    const stop = box?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!box || !stop || box.scrollWidth <= box.clientWidth) return;
    const left = stop.offsetLeft - (box.clientWidth - stop.offsetWidth) / 2;
    box.scrollTo({ left, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [i]);

  if (n === 0) return null;
  const current = slides[i]!;
  const first = slides[n - 1]!.year;
  const last = slides[0]!.year;
  // Images load for the visible slide, the one fading out and the next one only.
  const near = (k: number) => k === i || k === prev || k === (i + 1) % n;
  // The timeline reads left to right in time: oldest first.
  const chrono = slides.map((sl, k) => ({ ...sl, k })).reverse();
  const pos = chrono.findIndex((c) => c.k === i);

  return (
    <section className={s.region} aria-roledescription="carousel"
      aria-label={`Celebrating our legacy: committee photos, ${first} to ${last}`}
      onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHold(false); }}
      onKeyDown={(e) => {
        if (viewer !== null) return;
        if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
      }}>
      <div className={s.card}>
        <div className={s.frame}
          onPointerDown={(e) => { if (e.pointerType !== 'mouse') touchX.current = e.clientX; }}
          onPointerUp={(e) => {
            if (touchX.current === null) return;
            const dx = e.clientX - touchX.current;
            touchX.current = null;
            if (Math.abs(dx) > SWIPE) go(dx < 0 ? i + 1 : i - 1);
          }}
          onPointerCancel={() => { touchX.current = null; }}>
          {slides.map((sl, k) => (
            <div key={sl.year} className={`${s.slide} ${k === i ? s.on : ''}`} aria-hidden={k !== i}
              role="group" aria-roledescription="slide" aria-label={`${k + 1} of ${n}: ${sl.title}`}>
              {sl.image ? (near(k) && <SlidePhoto src={sl.image} alt={`BSO ${sl.title} group photo`} first={k === 0} />) : (
                <div role="img" aria-label={`BSO ${sl.title} group photo`} className={`ph ph--dark ${s.empty}`}>
                  <span>Photo placeholder<br />{sl.title} group photo</span>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className={`${s.bar} silk`}>
          <Silk />
          <p className={s.caption} aria-live={paused ? 'polite' : 'off'}>
            <span className={s.title}>{current.title}</span>
            <span className={s.count}><span className="sr-only">Photo </span>{pad(i + 1)}<span aria-hidden="true"> / </span><span className="sr-only"> of </span>{pad(n)}</span>
          </p>
          <div className={s.controls}>
            <button type="button" className={s.ctl} onClick={() => go(i - 1)} aria-label="Previous committee photo">
              <Icon name="chevronLeft" stroke={2.4} />
            </button>
            <button type="button" className={`${s.ctl} ${s.play}`} onClick={() => setPaused(!paused)}
              aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}>
              {paused ? <PlayIcon /> : <PauseIcon />}
            </button>
            <button type="button" className={s.ctl} onClick={() => go(i + 1)} aria-label="Next committee photo">
              <Icon name="chevronRight" stroke={2.4} />
            </button>
            <button type="button" className={s.ctl} onClick={() => setViewer(i)} aria-label={`View ${current.title} photo full screen`}>
              <Icon name="expand" stroke={2.2} />
            </button>
          </div>
        </div>
      </div>

      <div className={s.timeline} ref={timeline}>
        <div className={s.track} style={{ '--n': n, '--pos': pos } as React.CSSProperties}>
          <span className={s.rail} aria-hidden="true" />
          <span className={s.fill} aria-hidden="true" />
          <span className={s.marker} aria-hidden="true" />
          <ol className={s.stops} aria-label="Committee years">
          {chrono.map((c) => (
            <li key={c.year}>
              <button type="button" className={s.stop} onClick={() => go(c.k)}
                aria-current={c.k === i ? 'true' : undefined} aria-label={`${c.title}${c.k === i ? ', showing' : ''}`}>
                <span className={s.dot} aria-hidden="true" />
                <span className={s.year}>{c.year}</span>
              </button>
            </li>
          ))}
          </ol>
        </div>
      </div>

      {/* Rendered on <body>: the carousel's entrance animation would otherwise trap a fixed overlay inside it. */}
      {viewer !== null && createPortal(
        <Lightbox title={slides[viewer]!.title} photos={slides.map((sl) => sl.image)} index={viewer}
          onIndex={(k) => { setViewer(k); go(k); }} onClose={() => setViewer(null)} />,
        document.body,
      )}
    </section>
  );
}
