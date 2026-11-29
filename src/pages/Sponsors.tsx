import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../content/ContentContext';
import type { Sponsor, SponsorTier } from '../content/types';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { Seo } from '../components/Seo';
import { Silk } from '../components/Silk';
import { cad, perLabel } from '../lib/price';
import {
  CulturalBackground, DecorativeCorner, GeometricPattern, HeritageDivider, LotusOrnament, MandalaDecoration, Toran,
} from '../components/artwork';
import s from './Sponsors.module.css';

const GROUPS: { tiers: SponsorTier[]; name: string; covers: string; empty: string; big?: boolean }[] = [
  { tiers: ['title-platinum', 'diamond'], name: 'Title Platinum and Diamond', covers: 'Full year', empty: 'Title Platinum and Diamond sponsors will be listed here.', big: true },
  { tiers: ['gold'], name: 'Gold', covers: 'Navratri and Diwali', empty: 'Gold sponsors for the Navratri and Diwali season will be listed here.' },
  { tiers: ['silver'], name: 'Silver', covers: 'Single events', empty: 'Silver sponsors are thanked here for the event they support.' },
];
const TIER_NAME: Record<SponsorTier, string> = { 'title-platinum': 'Title Platinum', diamond: 'Diamond', gold: 'Gold', silver: 'Silver' };

const monogram = (name: string) => name.replace(/&/g, ' ').split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

function Mark({ sp, className }: { sp: Sponsor; className?: string }) {
  return (
    <div className={className}>
      {sp.logo
        ? <img src={sp.logo} alt={`${sp.name} logo`} loading="lazy" decoding="async" />
        : <span className={s.monogram} aria-hidden="true"><b>{monogram(sp.name)}</b></span>}
    </div>
  );
}

export default function Sponsors() {
  const { sponsors, pricing } = useContent();
  const term = sponsors[0]?.term ?? '';
  // The order sponsors are shown in, so Previous and Next in the details follow the page.
  const ordered = GROUPS.flatMap((g) => sponsors.filter((sp) => g.tiers.includes(sp.tier)));
  const [at, setAt] = useState<number | null>(null);
  const open = at === null ? null : ordered[at];
  const tier = open && pricing.sponsorships.find((t) => t.id === open.tier);
  const step = (d: number) => setAt((i) => (i === null ? i : (i + d + ordered.length) % ordered.length));

  return (
    <>
      <Seo path="/about-us/our-sponsors" title="Our Sponsors" description="The local businesses and families who sponsor Brahmin Samaj of Ontario events." />

      {/* ---------------------------------------------------------------- Introduction */}
      <section aria-labelledby="sponsors-h" className={`cultural-section ${s.intro}`}>
        <CulturalBackground className={s.introArt} reveal={false}>
          <Toran className={s.toran} opacity={0.22} accentOpacity={0.75} />
          <MandalaDecoration className={s.mandalaL} variant="floral" opacity={0.13} accentOpacity={0.45} />
          <MandalaDecoration className={s.mandalaR} variant="heritage" opacity={0.13} accentOpacity={0.45} />
        </CulturalBackground>
        <div className={`wrap ${s.introInner}`}>
          <LotusOrnament className={s.introLotus} opacity={0.75} accentOpacity={1} />
          <p className={s.eyebrow}>With gratitude</p>
          <h1 id="sponsors-h" className={s.title}>The businesses and families behind our {term} season</h1>
          <p className={s.lead}>Every garba hall, havan and picnic site is paid for in part by these sponsors. Select a sponsor to learn more, and please thank them with your business.</p>
          {ordered.length > 0 && (
            <ul className={s.summary} aria-label="Sponsors this season">
              {GROUPS.map((g) => {
                const n = sponsors.filter((sp) => g.tiers.includes(sp.tier)).length;
                return <li key={g.name}><a href={`#t-${g.tiers[0]}`}><strong>{n}</strong> {g.name}</a></li>;
              })}
            </ul>
          )}
        </div>
      </section>

      {/* ---------------------------------------------------------------- Sponsors by tier */}
      <div className={`cultural-section ${s.tiers}`}>
        <CulturalBackground>
          <GeometricPattern className={s.jali} opacity={0.05} tile={56} />
        </CulturalBackground>
        {GROUPS.map((g, gi) => {
          const list = sponsors.filter((sp) => g.tiers.includes(sp.tier));
          return (
            <section key={g.name} aria-labelledby={`t-${g.tiers[0]}`} className={s.group}>
              {gi > 0 && <HeritageDivider className={s.divider} variant={gi === 1 ? 'diamond' : 'rangoli'} opacity={0.4} accentOpacity={0.95} />}
              <div className="wrap">
                <header className={s.groupHead}>
                  <h2 id={`t-${g.tiers[0]}`}>{g.name}</h2>
                  <p><span className={`${s.chip} ${s[`chip_${g.tiers[0]}`]}`}>{g.covers}</span> {term} · {list.length === 1 ? '1 sponsor' : `${list.length} sponsors`}</p>
                </header>
                {list.length ? (
                  <ul className={`${s.grid} ${g.big ? s.gridBig : ''}`}>
                    {list.map((sp, i) => (
                      <li key={sp.id ?? sp.name} style={{ '--i': i } as React.CSSProperties}>
                        <button type="button" className={s.card} onClick={() => setAt(ordered.indexOf(sp))} aria-label={`${sp.name}, ${TIER_NAME[sp.tier]} sponsor. View details`}>
                          <Mark sp={sp} className={s.logo} />
                          <span className={s.caption}>
                            <span className={s.name}>{sp.name}</span>
                            <span className={s.more} aria-hidden="true">Details <svg viewBox="0 0 24 24"><path d="M5 12h13M13 7l5 5-5 5" /></svg></span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className={s.empty}>
                    <p>{g.empty}</p>
                    <Link className="btn btn-outline" to="/get-involved/sponsorship">See {g.name} sponsorship</Link>
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>

      {/* ---------------------------------------------------------------- Call to action */}
      <section aria-labelledby="become-h" className={`silk ${s.cta}`}>
        <Silk />
        <CulturalBackground className={s.ctaArt}>
          <MandalaDecoration className={s.ctaMandala} variant="heritage" color="var(--color-accent)" accent="var(--color-accent)" opacity={0.15} accentOpacity={0.3} />
          {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
            <DecorativeCorner key={c} corner={c} className={`${s.ctaCorner} ${s[`cc_${c}`]}`} color="var(--color-accent)" accent="var(--color-accent)" opacity={0.45} accentOpacity={0.85} />
          ))}
        </CulturalBackground>
        <div className={`wrap ${s.ctaInner}`}>
          <h2 id="become-h">Put your business in front of the samaj</h2>
          <p>Sponsors are seen by member families at every garba, havan, picnic and Diwali night of the season.</p>
          <Link className="btn btn-accent" to="/get-involved/sponsorship">See sponsorship tiers</Link>
        </div>
      </section>

      {/* ---------------------------------------------------------------- Sponsor details */}
      {open && (
        <Modal labelledBy="sponsor-h" onClose={() => setAt(null)} className={s.modal}>
          <div className={s.sheet} onKeyDown={(e) => {
            if (ordered.length < 2) return;
            if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
            if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
          }}>
            <MandalaDecoration className={s.sheetMandala} variant="floral" opacity={0.08} accentOpacity={0.3} />
            <div className={s.sheetMain} key={open.name}>
              <div className={s.sheetLogoFrame}><Mark sp={open} className={s.sheetLogo} /></div>
              <div className={s.sheetBody}>
                <span className={`${s.chip} ${s[`chip_${open.tier}`]}`}>{TIER_NAME[open.tier]} sponsor</span>
                <h2 id="sponsor-h">{open.name}</h2>
                <p className={s.season}>Supporting the samaj in the {open.term} season</p>
                <HeritageDivider className={s.sheetRule} variant="diamond" opacity={0.4} accentOpacity={1} />
                {tier && (
                  <dl className={s.facts}>
                    {tier.covers && <><dt>Their sponsorship covers</dt><dd>{tier.covers}</dd></>}
                    {tier.benefits.length > 0 && <><dt>How the samaj thanks them</dt><dd><ul>{tier.benefits.map((b) => <li key={b}>{b}</li>)}</ul></dd></>}
                    <dt>Sponsorship level</dt><dd>{tier.name}, {cad(tier.priceCad)} {perLabel(tier)}</dd>
                  </dl>
                )}
                <div className={s.sheetActions}>
                  {open.websiteUrl && (
                    <a className="btn btn-primary" href={open.websiteUrl} target="_blank" rel="noopener noreferrer">
                      Visit website <Icon name="external" size={18} /><span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  )}
                  <Link className={open.websiteUrl ? 'btn btn-outline' : 'btn btn-primary'} to="/get-involved/sponsorship">Become a sponsor too</Link>
                </div>
              </div>
            </div>
            {ordered.length > 1 && at !== null && (
              <nav className={s.pager} aria-label="Browse sponsors">
                <button type="button" onClick={() => step(-1)}><Icon name="arrowLeft" size={18} /><span>Previous<span className="sr-only">: {ordered[(at - 1 + ordered.length) % ordered.length]!.name}</span></span></button>
                <span className={s.pagerCount} aria-live="polite">{at + 1} of {ordered.length}</span>
                <button type="button" onClick={() => step(1)}><span>Next<span className="sr-only">: {ordered[(at + 1) % ordered.length]!.name}</span></span><Icon name="arrowRight" size={18} /></button>
              </nav>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
