import { useId, type CSSProperties, type ReactNode } from 'react';
import { alongCubic, dots, dotsAt, leaf, path, petalRing, polar, ring, scallops, spoke, type Pt, type Seg } from './geometry';

/**
 * The samaj's own line artwork, drawn in code so it scales cleanly, takes the theme's colours and
 * needs no image files. Every motif is decorative: hidden from assistive technology, never
 * clickable, and drawn with hairline strokes that keep one weight at every size.
 *
 * Two inks: the line colour (heritage red by default) and the detail colour (saffron gold).
 * `opacity` sets how strongly the lines show; `accentOpacity` sets the gold details separately,
 * so small gold points can stay bright inside very faint red linework.
 */

export type ArtMotion = 'spin' | 'float' | 'grow' | 'reveal' | 'flicker';

export interface ArtProps {
  className?: string;
  style?: CSSProperties;
  /** Width (a number is pixels). Height follows the motif's own proportions. */
  size?: string | number;
  /** Strength of the linework, 0–1. */
  opacity?: number;
  /** Strength of the gold details, 0–1. */
  accentOpacity?: number;
  /** Line colour (CSS colour or variable). */
  color?: string;
  /** Detail colour. */
  accent?: string;
  /** Optional motion. Always stilled for reduced motion, and spin is stilled on small screens. */
  motion?: ArtMotion;
  top?: string | number;
  right?: string | number;
  bottom?: string | number;
  left?: string | number;
}

type Vars = CSSProperties & Record<`--${string}`, string | number | undefined>;

function svg(p: ArtProps, viewBox: string | undefined, name: string, children: ReactNode, extra?: { preserveAspectRatio?: string }) {
  const style: Vars = {
    width: p.size, top: p.top, right: p.right, bottom: p.bottom, left: p.left,
    '--art-c': p.color, '--art-o': p.opacity, '--art-a': p.accent, '--art-ao': p.accentOpacity,
    ...p.style,
  };
  const cls = ['art', `art-${name}`, p.motion && `art--${p.motion}`, p.className].filter(Boolean).join(' ');
  return (
    <svg viewBox={viewBox} className={cls} style={style} aria-hidden="true" focusable="false" {...extra}>
      {children}
    </svg>
  );
}

/* Class names inside every motif (see artwork.css):
   l  hairline in the line colour     l2 the same, a little heavier     lf soft fill in the line colour
   g  hairline in gold                gf gold fill */

/* ---------------------------------------------------------------- Mandalas */

function heritageMandala() {
  return (
    <>
      <path className="l" d={dots(96, 99, 0.55)} />
      <path className="l l2" d={ring(12, leaf(66.5, 95, 12.5))} />
      <path className="g" d={ring(12, leaf(71.5, 88, 5.2))} />
      <path className="l" d={ring(12, leaf(66.5, 81, 4), 15)} />
      <path className="gf" d={dots(12, 97.4, 1.5)} />
      <path className="gf" d={dots(12, 84.4, 1, 15)} />
      <circle className="l" r={66} />
      <path className="l" d={scallops(48, 60, 2.8)} />
      <circle className="l l2" r={60} />
      <path className="gf" d={dots(24, 57.6, 0.95, 7.5)} />
      <path className="l" d={petalRing(24, 38.5, 55.5)} />
      <path className="g" d={petalRing(24, 40.6, 51, 0.5)} />
      <circle className="l" r={38.2} />
      <circle className="l" r={36} />
      <path className="gf" d={dots(16, 34, 0.85, 11.25)} />
      <path className="l" d={petalRing(16, 18.5, 32)} />
      <path className="l" d={ring(16, spoke(21.5, 28.5))} />
      <circle className="l l2" r={18} />
      <path className="l" d={ring(8, leaf(6, 16, 3.6))} />
      <circle className="g" r={6} />
      <circle className="gf" r={2.8} />
    </>
  );
}

function floralMandala() {
  return (
    <>
      <path className="lf" d={dots(48, 95, 0.7, 3.75)} />
      <path className="l" d={ring(24, leaf(76, 91, 3.2), 7.5)} />
      <path className="gf" d={dots(24, 72.5, 1.1, 7.5)} />
      <path className="l l2" d={scallops(24, 62.5, 3.6)} />
      <circle className="l" r={62.5} />
      <circle className="l l2" r={60} />
      <path className="l" d={ring(32, leaf(46.5, 58, 2.5))} />
      <circle className="l" r={46} />
      <path className="gf" d={dots(16, 43, 0.95, 11.25)} />
      <path className="l" d={petalRing(8, 16, 30, 0.8, 22.5)} />
      <path className="l l2" d={petalRing(8, 16, 40, 1.15)} />
      <path className="g" d={petalRing(8, 18, 34, 0.55)} />
      <circle className="l" r={16} />
      <path className="l" d={petalRing(8, 5, 15, 1.1)} />
      <circle className="g" r={5} />
      <circle className="gf" r={2.4} />
    </>
  );
}

/** A large mandala. `heritage` is the many-ringed temple mandala; `floral` an open eight-petal flower. */
export function MandalaDecoration({ variant = 'heritage', ...p }: ArtProps & { variant?: 'heritage' | 'floral' }) {
  return svg(p, '-100 -100 200 200', `mandala art-mandala--${variant}`, variant === 'heritage' ? heritageMandala() : floralMandala());
}

/* ---------------------------------------------------------------- Rangoli */

/** A rangoli: a festive eight-fold floor design of petals, loops and dots, as drawn at Diwali. */
export function RangoliPattern(p: ArtProps) {
  return svg(p, '-100 -100 200 200', 'rangoli', (
    <>
      <path className="lf" d={dots(32, 93, 1.2, 5.625)} />
      <path className="gf" d={dots(8, 85, 2.2)} />
      <path className="lf" d={petalRing(8, 40, 79)} />
      <path className="l l2" d={petalRing(8, 40, 79)} />
      <path className="g" d={ring(8, leaf(46, 70, 6))} />
      <path className="l" d={ring(8, leaf(40, 66, 8.5), 22.5)} />
      <path className="gf" d={dots(8, 70, 1.4, 22.5)} />
      <path className="gf" d={dots(16, 37.5, 1.2, 11.25)} />
      <circle className="l l2" r={34} />
      <path className="l" d={petalRing(8, 12, 26, 1, 22.5)} />
      <path className="gf" d={ring(8, leaf(9, 30, 5.5))} />
      <circle className="l" r={9} />
      <circle className="gf" r={4.5} />
    </>
  ));
}

/* ---------------------------------------------------------------- Lotus */

const LOTUS = [
  { r: 20, w: 6, a: 64 },
  { r: 28, w: 7.5, a: 32 },
  { r: 34, w: 8.5, a: 0 },
];
/** Each petal drawn once, turned left and right of the centre petal. */
const mirrored = (draw: (r: number, w: number) => Seg[]) =>
  LOTUS.flatMap(({ r, w, a }) => (a ? [path(draw(r, w), -a), path(draw(r, w), a)] : [path(draw(r, w))])).join('');
const lotusPetals = () => mirrored((r, w) => leaf(0, r, w));
const lotusVeins = () => mirrored((r) => [['M', [0, -4]], ['L', [0, -r * 0.74]]]);

/** A lotus seen from the side: five petals rising from a shallow bowl. */
export function LotusOrnament({ filled = false, ...p }: ArtProps & { filled?: boolean }) {
  const petals = lotusPetals(), veins = lotusVeins();
  return svg(p, '-40 -38 80 50', 'lotus', (
    <>
      {filled && <path className="lf" d={petals} />}
      <path className="l l2" d={petals} />
      <path className="g" d={veins} />
      <path className="g" d="M-27 4Q0 13 27 4M-17 9Q0 15 17 9" />
      <path className="gf" d={dotsAt([[-31, 2.5], [31, 2.5], [0, -38.5]], 1.4)} />
    </>
  ));
}

/* ---------------------------------------------------------------- Dividers and borders */

/** A thin gold rule with a centred ornament: a lotus, a bandhani diamond, or a row of rangoli flowers. */
export function HeritageDivider({ variant = 'lotus', ...p }: ArtProps & { variant?: 'lotus' | 'diamond' | 'rangoli' }) {
  const ends = <path className="gf" d="M6 12l4-4 4 4-4 4zM386 12l4-4 4 4-4 4z" />;
  let centre: ReactNode;
  if (variant === 'lotus') {
    centre = (
      <>
        <path className="g" d="M18 12H168M232 12H382M70 16.5H170M230 16.5H330" />
        <g transform="translate(200 15.5) scale(0.42)"><path className="l l2" d={lotusPetals()} /></g>
        <path className="gf" d={dotsAt([[176, 12], [224, 12]], 1.6)} />
      </>
    );
  } else if (variant === 'diamond') {
    centre = (
      <>
        <path className="g" d="M18 12H178M222 12H382" />
        <path className="gf" d={dotsAt([[200, 5.5], [193.5, 12], [206.5, 12], [200, 18.5]], 2.4)} />
        <path className="lf" d={dotsAt([[200, 12]], 1.8)} />
        <path className="gf" d={dotsAt([[184, 12], [216, 12]], 1.2)} />
      </>
    );
  } else {
    const xs = [40, 80, 120, 160, 200, 240, 280, 320, 360];
    centre = (
      <>
        <path className="g" d="M18 12H382" />
        <path className="lf" d={xs.map((x) => dotsAt([[x, 7], [x - 5, 12], [x + 5, 12], [x, 17]], 2.1)).join('')} />
        <path className="gf" d={dotsAt(xs.map((x) => [x, 12] as Pt), 1.5)} />
      </>
    );
  }
  return svg(p, '0 0 400 24', `divider art-divider--${variant}`, <>{ends}{centre}</>);
}

/* Patterns are drawn at their own scale (no viewBox), so a tile keeps its size however wide the box is. */

/** A flowing border of vine, leaves and small four-dot flowers that runs the full width. */
export function FloralBorder(p: ArtProps) {
  const id = useId().replace(/:/g, '');
  return svg(p, undefined, 'border', (
    <>
      <defs>
        <pattern id={`vine${id}`} width="64" height="28" patternUnits="userSpaceOnUse">
          <path className="l l2" d="M0 14C16 4 16 4 32 14S48 24 64 14" />
          <path className="l" d="M14 8.5C11 3 15 1 19 2.5C18 6 17 7.5 14 8.5ZM46 19.5C49 25 45 27 41 25.5C42 22 43 20.5 46 19.5Z" />
          <path className="gf" d={dotsAt([[32, 5], [28.5, 8.5], [35.5, 8.5], [32, 12]], 1.5)} />
          <path className="gf" d={dotsAt([[0, 22], [64, 22], [5, 5]], 1.1)} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#vine${id})`} />
    </>
  ));
}

/** Flowing red and gold curves that carry one section into the next. Stretches to any width. */
export function HeritageWave(p: ArtProps) {
  return svg(p, '0 0 1440 100', 'wave', (
    <>
      <path className="l" d="M0 88C300 66 560 100 800 82S1240 68 1440 80" />
      <path className="g" d="M0 72C260 40 500 100 740 66S1210 42 1440 62" />
      <path className="l l2" d="M0 60C240 20 480 90 720 56S1200 28 1440 50" />
    </>
  ), { preserveAspectRatio: 'none' });
}

/* ---------------------------------------------------------------- Corners */

export type Corner = 'tl' | 'tr' | 'bl' | 'br';

/** An ornamental corner: double rules along two edges meeting in a quarter rosette. */
export function DecorativeCorner({ corner = 'tl', ...p }: ArtProps & { corner?: Corner }) {
  const at: Pt = [4, 4];
  return svg(p, '0 0 120 120', `corner art-corner--${corner}`, (
    <>
      <path className="l l2" d="M4 4H116M4 4V116" />
      <path className="l" d="M11 11H96M11 11V96" />
      <path className="l" d="M4 32A28 28 0 0 0 32 4" />
      <path className="g" d="M4 23A19 19 0 0 0 23 4" />
      <path className="l" d={[path(leaf(6, 46, 7.5), 135, at), path(leaf(6, 34, 5), 108, at), path(leaf(6, 34, 5), 162, at)].join('')} />
      <path className="g" d={path(leaf(12, 36, 3), 135, at)} />
      <path className="gf" d={dotsAt([polar(50, 135).map((v) => v + 4) as Pt, [116, 4], [4, 116]], 1.7)} />
      <path className="gf" d="M96 11l3-3 3 3-3 3zM11 96l3-3 3 3-3 3z" />
    </>
  ));
}

/* ---------------------------------------------------------------- Architecture */

/** A temple arch: an ogee arch on two columns, beaded inside, a lamp hanging from its crown. */
export function HeritageArch(p: ArtProps) {
  const inner: [Pt, Pt, Pt, Pt][] = [[[36, 122], [36, 76], [78, 66], [100, 40]], [[100, 40], [122, 66], [164, 76], [164, 122]]];
  const beads = inner.flatMap((c) => alongCubic(...c, 9));
  return svg(p, '0 0 200 300', 'arch', (
    <>
      <path className="l l2" d="M20 290V116C20 62 72 56 100 20C128 56 180 62 180 116V290" />
      <path className="l" d="M36 290V122C36 76 78 66 100 40C122 66 164 76 164 122V290" />
      <path className="l" d="M12 116H44M156 116H188M12 110H44M156 110H188M6 290H194M0 298H200" />
      <path className="l" d="M100 20V8M96 10Q100 2 104 10" />
      <path className="gf" d={dotsAt([[100, 3], ...beads], 1.35)} />
      <path className="g" d="M100 44V84" />
      <path className="g" d="M100 84C93 92 93 100 100 104C107 100 107 92 100 84Z" />
      <path className="gf" d={dotsAt([[100, 96]], 1.8)} />
      <path className="l" d="M50 290V170C50 146 76 140 100 124C124 140 150 146 150 170V290" />
    </>
  ));
}

/** Toronto from the lake: the downtown towers, the dome and the CN Tower, with the water below. */
export function TorontoSkyline(p: ArtProps) {
  return svg(p, '0 0 640 220', 'skyline', (
    <>
      <path className="l" d={[
        'M20 200V150H60V200', 'M64 200V120H74V108H96V120H104V200', 'M110 200V84H134V200M110 92H134',
        'M140 200V96L152 80H164V200', 'M170 200V62H198V200M184 62V200', 'M204 200V100H226V200', 'M232 200V112H258V200',
        'M400 200V128H426V200', 'M432 200V96H452V104H458V200', 'M464 200V140H500V200', 'M506 200V88Q520 78 534 88V200',
        'M540 200V150H576V200', 'M584 200V166H620V200',
      ].join('')} />
      <path className="l" d="M118 100V196M126 100V196M241 120V196M249 120V196M412 136V196M472 148V196M482 148V196M492 148V196M514 96V196M526 96V196M550 158V196M566 158V196" />
      <path className="l l2" d="M262 200V178Q300 142 338 178V200M276 166L282 200M300 160V200M324 166L318 200" />
      <path className="l l2" d="M361 200L368.5 80M383 200L375.5 80M358 70Q372 58 386 70M369.5 63L370.6 32M374.5 63L373.4 32M368 32H376V26H368ZM372 26V4" />
      <ellipse className="l l2" cx="372" cy="72" rx="16" ry="5.5" />
      <ellipse className="g" cx="372" cy="79" rx="9" ry="2.4" />
      <path className="l l2" d="M0 200H640" />
      <path className="g" d="M40 208H120M170 208H300M350 208H470M520 208H610M90 215H180M250 215H330M410 215H540" />
      <path className="gf" d={dotsAt([[372, 4], [372, 72], [300, 150], [520, 80], [184, 58]], 1.5)} />
    </>
  ));
}

/* ---------------------------------------------------------------- Festive objects */

/** A diya: a clay oil lamp with a gold flame. With `motion="flicker"` the flame breathes. */
export function Diya(p: ArtProps) {
  const rays = [-62, -38, 38, 62].map((a) => path([['M', [0, -46]], ['L', [0, -54]]], a, [0, -14])).join('');
  return svg(p, '-40 -54 80 76', 'diya', (
    <>
      <path className="lf" d="M-34-2C-22 18 22 18 34-2C20 3-20 3-34-2Z" />
      <path className="l l2" d="M-34-2C-22 18 22 18 34-2C20 3-20 3-34-2ZM34-2L40-7" />
      <path className="l" d="M-28 4C-16 9 16 9 28 4M-10 13L-14 19H14L10 13" />
      <path className="gf" d={dotsAt([[-18, 9], [-6, 10.5], [6, 10.5], [18, 9]], 1.3)} />
      <g className="art-flame">
        <path className="gf" d="M0-2C-7-10-5-22 0-34C5-22 7-10 0-2Z" />
        <path className="l" d="M0-6C-3-11-2-17 0-23C2-17 3-11 0-6Z" />
      </g>
      <path className="g" d={rays} />
    </>
  ));
}

/** A toran: the garland of mango leaves and marigolds hung over doorways to welcome guests. */
export function Toran(p: ArtProps) {
  const id = useId().replace(/:/g, '');
  const marigold = (x: number) => dotsAt(Array.from({ length: 10 }, (_, i) => { const [dx, dy] = polar(5, 36 * i); return [dx + x, dy + 8] as Pt; }), 1.5);
  return svg(p, undefined, 'toran', (
    <>
      <defs>
        <pattern id={`toran${id}`} width="72" height="72" patternUnits="userSpaceOnUse">
          <path className="l l2" d="M0 8Q36 26 72 8" />
          <path className="lf" d={path(leaf(0, 34, 7.5), 180, [36, 17])} />
          <path className="l" d={path(leaf(0, 34, 7.5), 180, [36, 17])} />
          <path className="g" d="M36 20V44" />
          <path className="l" d={`${path(leaf(0, 22, 5), 165, [18, 13])}${path(leaf(0, 22, 5), 195, [54, 13])}`} />
          <path className="gf" d={`${marigold(0)}${marigold(72)}`} />
          <path className="gf" d={dotsAt([[0, 8], [72, 8], [36, 55], [18, 38], [54, 38]], 1.8)} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#toran${id})`} />
    </>
  ));
}

/** A kalash: the auspicious pot crowned with mango leaves and a coconut. */
export function Kalash(p: ArtProps) {
  const leaves = [-64, -34, 0, 34, 64].map((a) => path(leaf(0, a ? 30 : 26, 6.5), a, [0, -24])).join('');
  return svg(p, '-50 -66 100 122', 'kalash', (
    <>
      <path className="lf" d="M-14-18C-34-10-40 14-30 32C-22 46 22 46 30 32C40 14 34-10 14-18Z" />
      <path className="l l2" d="M-14-18C-34-10-40 14-30 32C-22 46 22 46 30 32C40 14 34-10 14-18ZM-16-24H16M-14-18Q0-14 14-18M-16-24Q0-28 16-24M-14 44L-18 54H18L14 44" />
      <path className="l" d={leaves} />
      <ellipse className="l l2" cx="0" cy="-38" rx="11" ry="13" />
      <path className="g" d="M-6-46Q0-52 6-46M-34 8Q0 18 34 8M-35 14Q0 24 35 14" />
      <path className="gf" d={dotsAt([[-24, 22], [-12, 25], [0, 26], [12, 25], [24, 22], [0, -52], [0, 4]], 1.5)} />
    </>
  ));
}

/** A single bandhani knot: four gold dots round a red centre. A small accent for scattering. */
export function BandhaniAccent(p: ArtProps) {
  return svg(p, '-10 -10 20 20', 'bandhani', (
    <>
      <path className="gf" d={dotsAt([[0, -6], [-6, 0], [6, 0], [0, 6]], 2.6)} />
      <path className="lf" d={dotsAt([[0, 0]], 2)} />
    </>
  ));
}

/* ---------------------------------------------------------------- Background patterns (layer 2) */

/** A jali: the eight-point star lattice of carved stone screens. Fills its box; fade it with a mask. */
export function GeometricPattern({ tile = 44, ...p }: ArtProps & { tile?: number }) {
  const id = useId().replace(/:/g, '');
  return svg(p, undefined, 'jali', (
    <>
      <defs>
        <pattern id={`jali${id}`} width={tile} height={tile} patternUnits="userSpaceOnUse" viewBox="0 0 40 40">
          <path className="l" d="M10 10H30V30H10ZM20 5.86L34.14 20L20 34.14L5.86 20ZM20 0V5.86M20 34.14V40M0 20H5.86M34.14 20H40" />
          <path className="lf" d={dotsAt([[0, 0], [40, 0], [0, 40], [40, 40]], 1.6)} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#jali${id})`} />
    </>
  ));
}

/** A field of paisleys (the mango motif of Indian textiles), turning alternately. Fills its box. */
export function PaisleyPattern(p: ArtProps) {
  const id = useId().replace(/:/g, '');
  const paisley = 'M0 16C-12 16-16 4-10-4C-5-10 4-10 6-18C10-10 12 0 8 8C6 13 3 16 0 16Z';
  const inner = 'M0 10C-7 10-9 3-5-1C-2-4 3-4 4-9C6-4 7 1 5 5C4 8 2 10 0 10Z';
  const one = (x: number, y: number, a: number) => (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      <path className="l" d={paisley} />
      <path className="l" d={inner} />
      <path className="gf" d={dotsAt([[-1, 5]], 1.6)} />
    </g>
  );
  return svg(p, undefined, 'paisley', (
    <>
      <defs>
        <pattern id={`paisley${id}`} width="80" height="80" patternUnits="userSpaceOnUse">
          {one(22, 22, -20)}
          {one(62, 62, 160)}
          <path className="gf" d={dotsAt([[62, 20], [20, 62]], 1.2)} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#paisley${id})`} />
    </>
  ));
}

/* ---------------------------------------------------------------- Temple and festival objects */

/** Temple bells: three brass bells hanging on beaded chains of different lengths. */
export function TempleBells(p: ArtProps) {
  const bell = (x: number, y: number, s: number) => {
    const at = (dx: number, dy: number) => `${x + dx * s} ${y + dy * s}`;
    return {
      body: `M${at(-5, 0)}C${at(-11, 3)} ${at(-11, 22)} ${at(-18, 32)}H${x + 18 * s}C${at(11, 22)} ${at(11, 3)} ${at(5, 0)}Z`,
      lip: `M${at(-20, 32)}H${x + 20 * s}M${at(-17, 36)}H${x + 17 * s}M${at(-4, -1)}Q${at(0, -7)} ${at(4, -1)}`,
      band: `M${at(-9, 14)}Q${at(0, 17)} ${at(9, 14)}M${at(-12, 22)}Q${at(0, 26)} ${at(12, 22)}`,
      clapper: [x, y + 40 * s] as Pt,
    };
  };
  const bells = [bell(24, 96, 0.9), bell(64, 150, 1.1), bell(104, 76, 0.8)];
  const chains: [number, number][] = [[24, 89], [64, 142], [104, 70]];
  return svg(p, '0 0 128 200', 'bells', (
    <>
      <path className="l l2" d="M0 4H128M2 9H126" />
      <path className="l" d={chains.map(([x, y]) => `M${x} 9V${y}`).join('')} />
      <path className="gf" d={dotsAt(chains.flatMap(([x, y]) => Array.from({ length: Math.floor((y - 14) / 9) }, (_, i) => [x, 16 + i * 9] as Pt)), 1.5)} />
      {bells.map((b, i) => (
        <g key={i}>
          <path className="lf" d={b.body} />
          <path className="l l2" d={b.body} />
          <path className="l" d={b.lip} />
          <path className="g" d={b.band} />
          <path className="gf" d={dotsAt([b.clapper], 2.6)} />
        </g>
      ))}
    </>
  ));
}

/** A shankha: the conch blown at the start of a puja, its spiral turning to the right. */
export function Shankha(p: ArtProps) {
  return svg(p, '-52 -32 104 64', 'shankha', (
    <>
      <path className="lf" d="M-44 2C-40-20-8-28 18-18C34-12 44-4 50 4C38 4 30 12 14 20C-6 28-40 22-44 2Z" />
      <path className="l l2" d="M-44 2C-40-20-8-28 18-18C34-12 44-4 50 4C38 4 30 12 14 20C-6 28-40 22-44 2Z" />
      <path className="l" d="M-38 0C-32-14-12-16-6-6C-2 2-10 10-20 6C-26 3-24-4-18-4" />
      <path className="l" d="M-6-22C0-12 2 2-2 22M10-20C14-8 16 6 12 20M24-14C28-6 30 2 28 12" />
      <path className="g" d="M-44 2C-48 6-50 10-50 14M50 4L52 0" />
      <path className="gf" d={dotsAt([[-20, 6], [-6, -6], [32, 2]], 1.4)} />
    </>
  ));
}

/** A peepal leaf: heart-shaped, with the long drawn-out tip and a fan of veins. */
export function PeepalLeaf(p: ArtProps) {
  const veins = [-1, 1].flatMap((d) => [8, 0, -8, -16].map((y, i) => `M0 ${y}Q${d * 12} ${y - 4 - i} ${d * (22 - i * 3)} ${y - 10 - i * 2}`)).join('');
  return svg(p, '-30 -50 60 100', 'peepal', (
    <>
      <path className="lf" d="M0 30C-30 16-34-20-8-28C-3-30-1-36 0-48C1-36 3-30 8-28C34-20 30 16 0 30Z" />
      <path className="l l2" d="M0 30C-30 16-34-20-8-28C-3-30-1-36 0-48C1-36 3-30 8-28C34-20 30 16 0 30Z" />
      <path className="l" d={`M0 46V-40${veins}`} />
      <path className="gf" d={dotsAt([[0, 46]], 1.8)} />
    </>
  ));
}

/** Dandiya: a pair of garba sticks crossed in mid-beat, with tassels and gold bands. */
export function Dandiya(p: ArtProps) {
  const stick = (deg: number) => path([['M', [-2.5, -42]], ['L', [-2.5, 42]], ['L', [2.5, 42]], ['L', [2.5, -42]], ['Z']], deg);
  const bands = (deg: number) => [-30, -12, 12, 30].map((y) => path([['M', [-4, y]], ['L', [4, y]]], deg)).join('');
  const tassel = (deg: number) => path([['M', [0, 42]], ['L', [-4, 54]], ['M', [0, 42]], ['L', [0, 56]], ['M', [0, 42]], ['L', [4, 54]]], deg);
  return svg(p, '-50 -50 100 100', 'dandiya', (
    <>
      <path className="lf" d={stick(-40) + stick(40)} />
      <path className="l l2" d={stick(-40) + stick(40)} />
      <path className="g" d={bands(-40) + bands(40) + tassel(-40) + tassel(40)} />
      <path className="gf" d={dotsAt([polar(-46, -40), polar(-46, 40), [0, 0]], 2)} />
    </>
  ));
}

/** Community: eight figures holding hands in a ring round a rangoli flower, as in a garba circle. */
export function CommunityCircle(p: ArtProps) {
  const heads = Array.from({ length: 8 }, (_, i) => polar(36, i * 45));
  const robes = ring(8, [['M', [-7, -20]], ['Q', [0, -24], [7, -20]], ['L', [3.5, -31]], ['L', [-3.5, -31]], ['Z']]);
  const hands = Array.from({ length: 8 }, (_, i) => polar(26, i * 45 + 22.5));
  return svg(p, '-46 -46 92 92', 'community', (
    <>
      <path className="lf" d={robes} />
      <path className="l l2" d={robes} />
      <path className="l" d={dotsAt(heads, 4.2)} />
      <circle className="g" r="26" />
      <path className="gf" d={dotsAt(hands, 1.8)} />
      <path className="g" d={ring(8, leaf(4, 13, 3.5), 22.5)} />
      <path className="gf" d={dotsAt([[0, 0]], 2.4)} />
    </>
  ));
}
