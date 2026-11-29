import { useState } from 'react';
import { useContent } from '../content/ContentContext';
import { PageHead } from '../components/PageHead';
import { PayLink } from '../components/PayLink';
import { Photo } from '../components/Photo';
import { Seo } from '../components/Seo';
import s from './Donations.module.css';
import { SectionArtwork } from '../components/artwork';

export default function Donations() {
  const { pricing } = useContent();
  const { suggested, paymentUrl } = pricing.donation;
  const [pick, setPick] = useState<string>(String(suggested[1] ?? suggested[0] ?? ''));
  const [other, setOther] = useState('');
  const amount = pick === 'other' ? (Number(other) > 0 ? Math.round(Number(other)) : null) : Number(pick);
  return (
    <>
      <Seo path="/get-involved/donations" title="Donations" description="Donate to the Brahmin Samaj of Ontario. Every gift, big or small, helps member families gather through the year." />
      <PageHead trail={[{ label: 'Get Involved', to: '/get-involved' }, { label: 'Donations' }]} title="Give to the samaj"
        intro="We welcome all donations and support to Brahmin Samaj of Ontario, no matter how big or small the amount." />
      <section aria-labelledby="give-h" className="section cultural-section">
        <SectionArtwork scene="give" />
        <div className="wrap split" style={{ alignItems: 'flex-start' }}>
          <div className="stack">
            <h2 id="give-h">Your gift keeps the year going</h2>
            <p className="lede">Every gift helps the volunteer committee host the pooja, havan, garba and picnics that bring member families together.</p>
            <Photo alt="Havan at a BSO Navratri gathering" label="Navratri Havan" style={{ aspectRatio: '3 / 2', borderRadius: 22 }} />
          </div>
          <div className="card stack" style={{ padding: 'clamp(22px, 4vw, 40px)', gap: 26 }}>
            <fieldset className="field">
              <legend className={s.legend}>Choose an amount</legend>
              <div className={s.amounts}>
                {[...suggested.map(String), 'other'].map((o) => (
                  <label key={o} className={s.amount}>
                    <input type="radio" name="amount" value={o} checked={pick === o} onChange={() => setPick(o)} />
                    <span>{o === 'other' ? 'Other' : `$${o}`}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            {pick === 'other' && (
              <div className="field">
                <label htmlFor="other">Your amount in dollars</label>
                <input id="other" type="number" min={1} inputMode="numeric" value={other} onChange={(e) => setOther(e.target.value)} placeholder="e.g. 75" />
              </div>
            )}
            <PayLink href={paymentUrl} event="Donation click" label={amount ? String(amount) : 'other'} style={{ minHeight: 60, fontSize: 20 }}>
              {amount ? `Donate $${amount.toLocaleString('en-CA')}` : 'Donate'}
            </PayLink>
            <p className="muted" style={{ fontSize: 16 }}>You will confirm the amount on Square{pricing.debitOnlyNote ? ' (debit cards only)' : ''}. Thank you for supporting the samaj.</p>
          </div>
        </div>
      </section>
    </>
  );
}
