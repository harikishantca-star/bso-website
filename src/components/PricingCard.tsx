import type { PriceTier } from '../content/types';
import { useContent } from '../content/ContentContext';
import { buyLabel, cad, perLabel } from '../lib/price';
import { Icon } from './Icon';
import { PayLink } from './PayLink';
import { Silk } from './Silk';
import s from './PricingCard.module.css';

interface Props { tier: PriceTier; kind: 'membership' | 'sponsor'; badge?: string }

export function PricingCard({ tier, kind, badge }: Props) {
  const { pricing } = useContent();
  const label = buyLabel(kind, tier);
  return (
    <article className={`card ${s.card} ${tier.featured ? `${s.featured} silk` : ''}`}>
      {tier.featured && <Silk />}
      <div className={s.top}>
        <h3>{tier.name}</h3>
        {badge && tier.featured && <span className="badge badge--gold">{badge}</span>}
      </div>
      <p className={s.price}><span className={s.amount}>{cad(tier.priceCad)}</span> <span className={s.per}>{perLabel(tier)}</span></p>
      {tier.covers && <p className={`${s.covers} ${kind === 'sponsor' ? s.strong : ''}`}>{tier.covers}</p>}
      <ul className={s.list}>
        {tier.benefits.map((b) => <li key={b}><Icon name="check" stroke={2.6} />{b}</li>)}
        {pricing.benefitsPendingNote && <li className="pending">{pricing.benefitsPendingNote}</li>}
      </ul>
      <PayLink href={tier.paymentUrl} event={kind === 'membership' ? 'Membership click' : 'Sponsorship click'} label={tier.name} className={`btn btn-primary ${s.cta}`}>
        {label}
      </PayLink>
    </article>
  );
}
