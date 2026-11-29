import { Link } from 'react-router-dom';
import { useContent } from '../content/ContentContext';
import { PageHead } from '../components/PageHead';
import { PaymentNote } from '../components/PayLink';
import { PricingCard } from '../components/PricingCard';
import { Seo } from '../components/Seo';
import { FloralBorder, SectionArtwork } from '../components/artwork';

const STEPS = [
  <><strong>Pick a plan</strong> above and press its button.</>,
  <><strong>Pay on Square.</strong> Use the same name and email you will register for events with.</>,
  <><strong>Register for events</strong> as they are announced. <Link to="/events">See what is coming up</Link>.</>,
];

export default function Memberships() {
  const { pricing } = useContent();
  return (
    <>
      <Seo path="/get-involved/memberships" title="Memberships" description={`Join the Brahmin Samaj of Ontario. ${pricing.memberships.map((t) => `${t.name} $${t.priceCad} a year`).join(', ')}. Pay online on Square.`} />
      <PageHead trail={[{ label: 'Get Involved', to: '/get-involved' }, { label: 'Memberships' }]} title="Membership for the year, for your whole family"
        intro="A paid membership lets you into every BSO event. Pick a plan, pay on Square, and you are set until next year." />
      <section aria-labelledby="plans-h" className="section cultural-section">
        <SectionArtwork scene="plans" />
        <div className="wrap stack" style={{ gap: 32 }}>
          <h2 id="plans-h">Choose a plan</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: 24 }}>
            {pricing.memberships.map((t) => <PricingCard key={t.id} tier={t} kind="membership" badge="Most families choose this" />)}
          </div>
          <PaymentNote />
        </div>
      </section>
      <section aria-labelledby="how-h" className="section section--sand cultural-section">
        <SectionArtwork scene="steps" />
        <FloralBorder opacity={0.24} accentOpacity={0.7} style={{ position: 'absolute', top: 0, left: 0 }} />
        <div className="wrap split" style={{ alignItems: 'flex-start' }}>
          <h2 id="how-h">Joining takes about two minutes</h2>
          <ol style={{ margin: 0, padding: 0, listStyle: 'none', flexGrow: 1.5 }}>
            {STEPS.map((step, i) => (
              <li key={i} style={{ display: 'flex', gap: 20, padding: '22px 0', borderTop: '1px solid var(--color-border)', borderBottom: i === STEPS.length - 1 ? '1px solid var(--color-border)' : undefined }}>
                <span aria-hidden="true" style={{ fontFamily: 'var(--font-display)', fontSize: 32, color: 'var(--color-primary)', lineHeight: 1, minWidth: 28 }}>{i + 1}</span>
                <span style={{ fontSize: 19 }}>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section style={{ padding: '80px 0 112px' }}>
        <div className="wrap section-head" style={{ alignItems: 'center', margin: '0 auto' }}>
          <div className="stack" style={{ gap: 10, maxWidth: 640 }}>
            <h2 style={{ fontSize: 'clamp(28px, 3vw, 34px)' }}>New to the GTA, or not sure which plan fits?</h2>
            <p className="lede muted">Ask the committee. Choose “Membership” as the topic and someone will reply.</p>
          </div>
          <Link className="btn btn-outline" to="/contact-us?topic=Membership">Ask about membership</Link>
        </div>
      </section>
    </>
  );
}
