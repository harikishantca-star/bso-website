import { useCallback, useEffect, useState } from 'react';
import { useContent } from '../content/ContentContext';
import { Icon, PauseIcon, PlayIcon } from './Icon';
import { Photo } from './Photo';
import s from './HeroSlider.module.css';

const INTERVAL = 6000;

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** Committee photos 2019–2026. Advances every 6 s; pauses on hover, on focus, and with the Pause button. */
export function HeroSlider() {
  const { site } = useContent();
  const slides = site.heroSlides;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hold, setHold] = useState(false);

  useEffect(() => { if (prefersReducedMotion()) setPaused(true); }, []);

  const go = useCallback((n: number) => setI(((n % slides.length) + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (paused || hold) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % slides.length), INTERVAL);
    return () => window.clearInterval(t);
  }, [paused, hold, slides.length]);

  const current = slides[i];
  return (
    <section className={s.region} aria-roledescription="carousel" aria-label={`Committee photos, ${slides.at(-1)?.year} to ${slides[0]?.year}`}
      onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHold(false); }}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); }}>
      <div className={s.slides} aria-live={paused ? 'polite' : 'off'}>
        {slides.map((sl, k) => (
          <div key={sl.year} className={`${s.slide} ${k === i ? s.on : ''}`} aria-hidden={k !== i}
            role="group" aria-roledescription="slide" aria-label={`${k + 1} of ${slides.length}: ${sl.title}`}>
            <Photo src={sl.image} alt={`BSO ${sl.title} group photo`} label={`BSO ${sl.title} group photo`} dark eager={k === 0} />
          </div>
        ))}
      </div>
      <div className={s.controls}>
        <div className={s.head}>
          <p className={s.title}>{current?.title}</p>
          <div className={s.buttons}>
            <button type="button" className={s.round} onClick={() => go(i - 1)} aria-label="Previous committee photo"><Icon name="chevronLeft" stroke={2.4} /></button>
            <button type="button" className={s.pause} onClick={() => setPaused(!paused)} aria-pressed={paused}>
              {paused ? <><PlayIcon />Play</> : <><PauseIcon />Pause</>}
              <span className="sr-only"> slideshow</span>
            </button>
            <button type="button" className={s.round} onClick={() => go(i + 1)} aria-label="Next committee photo"><Icon name="chevronRight" stroke={2.4} /></button>
          </div>
        </div>
        <div className={s.years} role="group" aria-label="Choose a committee year">
          {slides.map((sl, k) => (
            <button key={sl.year} type="button" className={s.year} aria-current={k === i ? 'true' : undefined} onClick={() => go(k)}>{sl.year}</button>
          ))}
        </div>
      </div>
    </section>
  );
}
