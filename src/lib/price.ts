import type { PriceTier } from '../content/types';

export const cad = (n: number) => `$${n.toLocaleString('en-CA')}`;
export const perLabel = (t: PriceTier) => (t.period === 'year' ? 'a year' : 'an event');

/** Button labels are generated from priceCad, so a button can never show a different amount from its tier. */
export function buyLabel(kind: 'membership' | 'sponsor', t: PriceTier): string {
  return kind === 'membership' ? `Buy ${t.name} membership · ${cad(t.priceCad)}` : `Sponsor ${t.name} · ${cad(t.priceCad)}`;
}
