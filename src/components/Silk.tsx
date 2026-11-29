import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import { createSilkRenderer } from '@/components/ui/j-shader';

/**
 * One moving silk for the whole site. SilkProvider renders the shader once per frame, sized to the
 * window, into a canvas that is never shown. Every <Silk /> is a window onto that one frame: it copies
 * the slice under its own position on screen. So all maroon areas show the same silk at the same
 * moment, and it flows on unbroken from one to the next as the page scrolls, like a fixed background.
 *
 * Without WebGL, before hydration, or outside a provider, the windows stay transparent and the
 * maroon underneath (.silk keeps its background colour) shows instead.
 */

interface Registry { add(c: HTMLCanvasElement): () => void }
const SilkContext = createContext<Registry | null>(null);

const MAX_FIELD_PIXELS = 700_000; // the silk is soft, so it renders well below screen resolution
const SURFACE_DPR = 1.5;

export function SilkProvider({ children }: { children: ReactNode }) {
  const surfaces = useRef(new Set<HTMLCanvasElement>());
  const visible = useRef(new Set<HTMLCanvasElement>());
  const kick = useRef<() => void>(() => {});
  const observer = useRef<IntersectionObserver | null>(null);

  const registry = useRef<Registry>({
    add(c) {
      surfaces.current.add(c);
      observer.current?.observe(c);
      kick.current();
      return () => { surfaces.current.delete(c); visible.current.delete(c); observer.current?.unobserve(c); };
    },
  });

  useEffect(() => {
    const field = document.createElement('canvas');
    const silk = createSilkRenderer(field);
    if (!silk) return;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const start = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      raf = 0;
      if (document.visibilityState !== 'visible' || visible.current.size === 0) return;
      const vw = window.innerWidth, vh = window.innerHeight;
      const scale = Math.min(0.75, Math.sqrt(MAX_FIELD_PIXELS / (vw * vh)));
      const fw = Math.max(1, Math.round(vw * scale)), fh = Math.max(1, Math.round(vh * scale));
      if (field.width !== fw || field.height !== fh) { field.width = fw; field.height = fh; }
      silk.draw(still?.matches ? 12 : (now - start) / 1000);

      const dpr = Math.min(window.devicePixelRatio || 1, SURFACE_DPR);
      for (const c of visible.current) {
        const r = c.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
        if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
        const ctx = c.getContext('2d');
        if (!ctx) continue;
        // The slice of the window-sized silk that lies under this element right now. WebGL's y axis
        // runs upward, but drawImage reads canvases top-down, so screen coordinates map directly.
        ctx.drawImage(field, r.left * (fw / vw), r.top * (fh / vh), r.width * (fw / vw), r.height * (fh / vh), 0, 0, w, h);
      }
      if (!still?.matches) raf = requestAnimationFrame(frame);
    };
    const request = () => { if (raf === 0) raf = requestAnimationFrame(frame); };
    kick.current = request;

    observer.current = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const c = e.target as HTMLCanvasElement;
        if (e.isIntersecting) visible.current.add(c); else visible.current.delete(c);
      }
      request();
    });
    for (const c of surfaces.current) observer.current.observe(c);

    // A still silk only needs redrawing when the windows move over it.
    const onMove = () => { if (still?.matches) request(); };
    window.addEventListener('scroll', onMove, { passive: true });
    window.addEventListener('resize', request);
    document.addEventListener('visibilitychange', request);
    still?.addEventListener?.('change', request);
    request();

    return () => {
      cancelAnimationFrame(raf);
      observer.current?.disconnect();
      observer.current = null;
      kick.current = () => {};
      window.removeEventListener('scroll', onMove);
      window.removeEventListener('resize', request);
      document.removeEventListener('visibilitychange', request);
      still?.removeEventListener?.('change', request);
      silk.dispose();
    };
  }, []);

  return <SilkContext.Provider value={registry.current}>{children}</SilkContext.Provider>;
}

/** A window onto the site's silk. Put it first inside an element with the `silk` class. */
export function Silk() {
  const ref = useRef<HTMLCanvasElement>(null);
  const registry = useContext(SilkContext);
  useEffect(() => (ref.current && registry ? registry.add(ref.current) : undefined), [registry]);
  return <canvas ref={ref} className="silk-canvas" aria-hidden="true" />;
}
