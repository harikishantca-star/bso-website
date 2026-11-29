import type { Sponsor } from '../content/types';

/**
 * Sponsor logos; each links to the sponsor's website when one is on file. Every card is the same
 * shape and the logo fills it edge to edge. A logo of a different shape is trimmed at its edges
 * rather than stretched.
 */
export function SponsorGrid({ sponsors, min = 220, tall = false }: { sponsors: Sponsor[]; min?: number; tall?: boolean }) {
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 16, gridTemplateColumns: `repeat(auto-fill, minmax(min(${min}px, 100%), 1fr))` }}>
      {sponsors.map((sp) => {
        const inner = sp.logo
          ? <img src={sp.logo} alt={sp.name} loading="lazy" decoding="async" style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} />
          : <><span className="muted" style={{ fontSize: 13, fontWeight: 600 }}>Logo placeholder</span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--color-primary-hover)', lineHeight: 1.15 }}>{sp.name}</span></>;
        const style: React.CSSProperties = {
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, textAlign: 'center',
          boxSizing: 'border-box', width: '100%', aspectRatio: tall ? '16 / 10' : '3 / 2', padding: sp.logo ? 0 : 18, overflow: 'hidden',
        };
        return (
          <li key={sp.id ?? sp.name} style={{ minWidth: 0 }}>
            {sp.websiteUrl
              ? <a className="card" href={sp.websiteUrl} target="_blank" rel="noopener noreferrer" style={style} aria-label={`${sp.name} (opens in a new tab)`}>{inner}</a>
              : <div className="card" style={style}>{inner}</div>}
          </li>
        );
      })}
    </ul>
  );
}
