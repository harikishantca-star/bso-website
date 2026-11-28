import type { BsoEvent, PriceTier } from '../content/types';
import { eventStatus, splitEvents, timeRange, toIcs } from '../lib/events';
import { buyLabel } from '../lib/price';

const ev = (slug: string, date: string | null): BsoEvent => ({ slug, title: slug, date, venue: 'V', address: 'A', membersOnly: true });

describe('event status', () => {
  const now = new Date(2026, 10, 28, 15, 0);
  it('derives upcoming and ended from the date', () => {
    expect(eventStatus(ev('a', '2026-11-28'), now)).toBe('upcoming');
    expect(eventStatus(ev('b', '2026-11-27'), now)).toBe('ended');
    expect(eventStatus(ev('c', null), now)).toBe('upcoming');
  });
  it('sorts upcoming soonest first and past newest first', () => {
    const { upcoming, past } = splitEvents([ev('tba', null), ev('jan', '2027-01-10'), ev('dec', '2026-12-05'), ev('oct', '2026-10-16'), ev('apr', '2026-04-12')], now);
    expect(upcoming.map((e) => e.slug)).toEqual(['dec', 'jan', 'tba']);
    expect(past.map((e) => e.slug)).toEqual(['oct', 'apr']);
  });
  it('formats times and calendar files', () => {
    expect(timeRange({ ...ev('x', '2026-10-18'), startTime: '09:00', endTime: '14:00' })).toBe('9:00 AM to 2:00 PM');
    expect(timeRange({ ...ev('x', '2026-10-16'), startTime: '18:00' })).toBe('6:00 PM onwards');
    expect(toIcs({ ...ev('g', '2026-10-16'), startTime: '18:00' }, 'https://x')).toContain('DTSTART;TZID=America/Toronto:20261016T180000');
    expect(toIcs(ev('tba', null), 'https://x')).toBeNull();
  });
});

describe('payment buttons', () => {
  it('always show the tier price', () => {
    const gold: PriceTier = { id: 'gold', name: 'Gold', priceCad: 500, period: 'year', benefits: [], paymentUrl: 'https://square.link' };
    expect(buyLabel('sponsor', gold)).toBe('Sponsor Gold · $500');
    expect(buyLabel('sponsor', { ...gold, name: 'Title Platinum', priceCad: 1500 })).toBe('Sponsor Title Platinum · $1,500');
  });
});
