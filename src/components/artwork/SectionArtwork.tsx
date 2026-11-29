import { memo, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  BandhaniAccent, DecorativeCorner, Diya, GeometricPattern, HeritageArch, Kalash, LotusOrnament, MandalaDecoration, PaisleyPattern,
  RangoliPattern, Toran, TorontoSkyline,
} from './Motifs';
import './artwork.css';

/**
 * The artwork layer behind a section's content. Put it first inside an element with the
 * `cultural-section` class; it fills that element, clips what hangs outside, ignores the pointer,
 * and fades in the first time it scrolls into view (unless `reveal` is false).
 */
export function CulturalBackground({ children, className, reveal = true }: { children: ReactNode; className?: string; reveal?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(!reveal);
  useEffect(() => {
    const el = ref.current;
    if (shown || !el) return;
    if (!('IntersectionObserver' in window)) { setShown(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setShown(true); io.disconnect(); } }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [shown]);
  return (
    <div ref={ref} className={`cultural-background${className ? ` ${className}` : ''}`} aria-hidden="true" data-reveal={reveal ? '' : undefined} data-in={shown ? '' : undefined}>
      {children}
    </div>
  );
}

/**
 * One artistic composition per kind of section. Each draws from the same set of motifs but places
 * them differently, so pages share a hand without repeating a wallpaper. Positions, sizes and the
 * small-screen simplifications live in artwork.css under `.scene-<name>`.
 */
export type Scene =
  | 'hero' | 'mission' | 'president' | 'events' | 'sponsors' | 'history' | 'values' | 'committee' | 'upcoming' | 'facts'
  | 'plans' | 'steps' | 'ways' | 'tiers' | 'reach' | 'give' | 'volunteer' | 'register' | 'media' | 'contact' | 'legal'
  | 'notfound' | 'footer' | 'pagehead';

const gold = 'var(--color-accent)';
const corners = (o: number, ao: number, which: ('tl' | 'tr' | 'bl' | 'br')[] = ['tl', 'tr', 'bl', 'br']) =>
  which.map((c) => <DecorativeCorner key={c} className={`a-${c}`} corner={c} opacity={o} accentOpacity={ao} />);
const knots = (n: number, ao = 0.9) => Array.from({ length: n }, (_, i) => <BandhaniAccent key={i} className={`a-k${i + 1}`} accentOpacity={ao} opacity={0.5} />);

const SCENES: Record<Scene, () => ReactNode> = {
  hero: () => (
    <>
      <GeometricPattern className="a-jali" opacity={0.07} />
      <MandalaDecoration className="a-left" variant="heritage" opacity={0.26} accentOpacity={0.85} motion="spin" />
      <MandalaDecoration className="a-right" variant="floral" opacity={0.22} accentOpacity={0.8} />
      <TorontoSkyline className="a-skyline" opacity={0.26} accentOpacity={0.7} />
      <LotusOrnament className="a-lotusL" opacity={0.3} accentOpacity={0.8} />
      {knots(5)}
    </>
  ),
  mission: () => (
    <>
      <GeometricPattern className="a-jali" opacity={0.08} tile={52} />
      <MandalaDecoration className="a-behind" variant="floral" opacity={0.12} accentOpacity={0.45} />
    </>
  ),
  president: () => (
    <>
      <PaisleyPattern className="a-paisley" opacity={0.1} accentOpacity={0.4} />
      <Diya className="a-diya" opacity={0.4} accentOpacity={0.95} motion="flicker" />
    </>
  ),
  events: () => (
    <>
      <RangoliPattern className="a-tr" opacity={0.22} accentOpacity={0.7} motion="float" />
      <RangoliPattern className="a-bl" opacity={0.18} accentOpacity={0.6} />
      {knots(3)}
    </>
  ),
  sponsors: () => <Toran className="a-toran" opacity={0.26} accentOpacity={0.85} />,
  history: () => (
    <>
      <HeritageArch className="a-arch1" opacity={0.24} accentOpacity={0.8} />
      <HeritageArch className="a-arch2" opacity={0.18} accentOpacity={0.65} />
    </>
  ),
  values: () => (
    <>
      <PaisleyPattern className="a-paisley" opacity={0.13} accentOpacity={0.45} />
      <LotusOrnament className="a-lotus" filled opacity={0.16} accentOpacity={0.7} />
    </>
  ),
  committee: () => (
    <>
      {corners(0.36, 0.9)}
      <MandalaDecoration className="a-mid" variant="heritage" opacity={0.1} accentOpacity={0.35} />
    </>
  ),
  upcoming: () => (
    <>
      <RangoliPattern className="a-tr" opacity={0.2} accentOpacity={0.65} motion="float" />
      <MandalaDecoration className="a-bl" variant="floral" opacity={0.16} accentOpacity={0.55} />
      <Diya className="a-diya" opacity={0.4} accentOpacity={0.95} motion="flicker" />
    </>
  ),
  facts: () => (
    <>
      <RangoliPattern className="a-tr" opacity={0.18} accentOpacity={0.6} />
      <Diya className="a-diya" opacity={0.4} accentOpacity={0.95} motion="flicker" />
    </>
  ),
  plans: () => (
    <>
      <LotusOrnament className="a-lotus" filled opacity={0.2} accentOpacity={0.85} />
      {knots(2)}
    </>
  ),
  steps: () => (
    <>
      <LotusOrnament className="a-lotus" filled opacity={0.16} accentOpacity={0.7} />
      <Kalash className="a-kalash" opacity={0.2} accentOpacity={0.75} />
    </>
  ),
  ways: () => (
    <>
      <Toran className="a-toran" opacity={0.24} accentOpacity={0.85} />
      <Diya className="a-diyaL" opacity={0.4} accentOpacity={0.95} motion="flicker" />
      <Diya className="a-diyaR" opacity={0.4} accentOpacity={0.95} motion="flicker" />
    </>
  ),
  tiers: () => (
    <>
      {corners(0.32, 0.85, ['tl', 'tr'])}
      <MandalaDecoration className="a-tr2" variant="heritage" opacity={0.12} accentOpacity={0.45} />
    </>
  ),
  reach: () => <Kalash className="a-kalash" opacity={0.22} accentOpacity={0.8} />,
  give: () => (
    <>
      <Kalash className="a-kalash" opacity={0.22} accentOpacity={0.8} />
      <MandalaDecoration className="a-tr" variant="floral" opacity={0.14} accentOpacity={0.5} />
    </>
  ),
  volunteer: () => (
    <>
      <RangoliPattern className="a-bl" opacity={0.18} accentOpacity={0.6} />
      <HeritageArch className="a-arch" opacity={0.18} accentOpacity={0.65} />
    </>
  ),
  register: () => (
    <>
      <MandalaDecoration className="a-tr" variant="floral" opacity={0.15} accentOpacity={0.55} />
      <Diya className="a-diya" opacity={0.4} accentOpacity={0.95} motion="flicker" />
    </>
  ),
  media: () => corners(0.28, 0.8, ['tl', 'br']),
  contact: () => (
    <>
      <MandalaDecoration className="a-tr" variant="floral" opacity={0.17} accentOpacity={0.65} />
      <TorontoSkyline className="a-skyline" opacity={0.24} accentOpacity={0.7} />
    </>
  ),
  legal: () => corners(0.26, 0.75, ['tl', 'br']),
  notfound: () => (
    <>
      <MandalaDecoration className="a-behind" variant="heritage" opacity={0.2} accentOpacity={0.7} motion="spin" />
      {knots(3)}
    </>
  ),
  footer: () => (
    <>
      <MandalaDecoration className="a-right" variant="heritage" color={gold} accent={gold} opacity={0.18} accentOpacity={0.36} />
      <MandalaDecoration className="a-left" variant="floral" color={gold} accent={gold} opacity={0.12} accentOpacity={0.26} />
    </>
  ),
  pagehead: () => (
    <>
      <MandalaDecoration className="a-right" variant="heritage" color={gold} accent={gold} opacity={0.2} accentOpacity={0.4} />
      <LotusOrnament className="a-lotus" color={gold} accent={gold} opacity={0.22} accentOpacity={0.4} />
    </>
  ),
};

/** Memoised: the art never changes with its section, so typing in a form does not redraw a mandala. */
export const SectionArtwork = memo(function SectionArtwork({ scene, reveal }: { scene: Scene; reveal?: boolean }) {
  return <CulturalBackground className={`scene-${scene}`} reveal={reveal}>{SCENES[scene]()}</CulturalBackground>;
});

/** A mandala glowing out from behind a portrait. Give the wrapper the sizing the photo used to have. */
export function PhotoHalo({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={`art-halo${className ? ` ${className}` : ''}`} style={style}>
      <MandalaDecoration variant="floral" opacity={0.22} accentOpacity={0.75} />
      {children}
    </div>
  );
}
