/**
 * Geometry for the samaj's line artwork. Every motif is drawn on a centred grid where 0° points up
 * and angles run clockwise, then repeated round a circle. Repeats are merged into one path string,
 * so a mandala of several hundred petals is still only a dozen SVG elements.
 */

export type Pt = [number, number];
/** One path command with its points, e.g. ['C', c1, c2, end]. Points are in the motif's local frame. */
export type Seg = [string, ...Pt[]];

const round = (n: number) => Math.round(n * 100) / 100;
const rad = (deg: number) => (deg * Math.PI) / 180;

/** The point at radius r and angle deg (0° = up, clockwise). */
export const polar = (r: number, deg: number): Pt => [round(r * Math.sin(rad(deg))), round(-r * Math.cos(rad(deg)))];

const turn = ([x, y]: Pt, deg: number, [ox, oy]: Pt = [0, 0]): Pt => {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg));
  return [round(x * c - y * s + ox), round(x * s + y * c + oy)];
};

/** Writes segments as path data, turned by deg about the origin and then moved to `at`. */
export const path = (segs: Seg[], deg = 0, at?: Pt) =>
  segs.map(([cmd, ...pts]) => cmd + pts.map((p) => turn(p, deg, at).join(' ')).join(' ')).join('');

/** The same shape n times round the centre, starting at `offset` degrees. */
export const ring = (n: number, segs: Seg[], offset = 0) =>
  Array.from({ length: n }, (_, i) => path(segs, offset + (360 / n) * i)).join('');

/** A pointed leaf from radius r0 to r1, w wide at its fullest. */
export const leaf = (r0: number, r1: number, w: number): Seg[] => {
  const h = r1 - r0;
  return [
    ['M', [0, -r0]],
    ['C', [w, -(r0 + h * 0.3)], [w * 0.6, -(r1 - h * 0.15)], [0, -r1]],
    ['C', [-w * 0.6, -(r1 - h * 0.15)], [-w, -(r0 + h * 0.3)], [0, -r0]],
    ['Z'],
  ];
};

/** A lotus petal: an open base on radius r0, swelling sides and a pointed tip at r1. */
export const petal = (r0: number, r1: number, w: number): Seg[] => {
  const h = r1 - r0;
  return [
    ['M', [-w, -r0]],
    ['C', [-w * 1.15, -(r0 + h * 0.6)], [-w * 0.3, -(r1 - h * 0.12)], [0, -r1]],
    ['C', [w * 0.3, -(r1 - h * 0.12)], [w * 1.15, -(r0 + h * 0.6)], [w, -r0]],
  ];
};

/** n petals that meet at their bases round radius r0 (k widens or narrows them). */
export const petalRing = (n: number, r0: number, r1: number, k = 1, offset = 0) => ring(n, petal(r0, r1, (k * Math.PI * r0) / n), offset);

export const spoke = (r0: number, r1: number): Seg[] => [['M', [0, -r0]], ['L', [0, -r1]]];

const circle = ([x, y]: Pt, r: number) => `M${round(x - r)} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;

/** n dots of radius size on a circle of radius r. */
export const dots = (n: number, r: number, size: number, offset = 0) =>
  Array.from({ length: n }, (_, i) => circle(polar(r, offset + (360 / n) * i), size)).join('');

/** Dots at given points. */
export const dotsAt = (pts: Pt[], size: number) => pts.map((p) => circle(p, size)).join('');

/** A scalloped edge: n arches standing on radius r, rising `depth` above it. */
export const scallops = (n: number, r: number, depth: number, offset = 0) => {
  const step = 360 / n;
  return Array.from({ length: n }, (_, i) => {
    const a = offset + step * i;
    const [x0, y0] = polar(r, a), [cx, cy] = polar(r + depth * 2, a + step / 2), [x1, y1] = polar(r, a + step);
    return `M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}`;
  }).join('');
};

/** n evenly spaced points along a cubic Bézier curve, ends excluded. */
export const alongCubic = (p0: Pt, p1: Pt, p2: Pt, p3: Pt, n: number): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / (n + 1), u = 1 - t;
    const at = (k: 0 | 1) => round(u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]);
    return [at(0), at(1)] as Pt;
  });
