import { bundled, CONTENT_KEYS } from '../content';
import { schemas } from '../content/schemas';

describe('content files', () => {
  it.each(CONTENT_KEYS)('%s is valid', (key) => {
    const r = schemas[key].safeParse(bundled[key]);
    if (!r.success) throw new Error(JSON.stringify(r.error.issues.slice(0, 3)));
  });
  it('pricing matches the PRD', () => {
    const p = Object.fromEntries([...bundled.pricing.memberships, ...bundled.pricing.sponsorships].map((t) => [t.id, t.priceCad]));
    expect(p).toEqual({ family: 50, single: 40, 'title-platinum': 1500, diamond: 1000, gold: 500, silver: 250 });
    expect(bundled.pricing.donation.suggested).toEqual([25, 51, 101, 251]);
  });
  // The admin portal sends database ids back on save; validation must keep them, or every
  // save would look like new items and duplicate the list.
  it.each(['events', 'committee', 'sponsors', 'galleries'] as const)('%s keeps database ids through validation', (key) => {
    const id = '7b0c5d4e-2f6a-4c1b-9e8d-3a2b1c0d9e8f';
    const item = { ...(bundled[key][0] as object), id };
    const r = schemas[key].safeParse([item]);
    expect(r.success && (r.data as { id?: string }[])[0]?.id).toBe(id);
  });
  it('rejects an id that is not a database id', () => {
    expect(schemas.events.safeParse([{ ...bundled.events[0], id: 'not-a-uuid' }]).success).toBe(false);
  });
  it('site settings are as given', () => {
    expect(bundled.site.email).toBe('info@brahminsamajontario.org');
    expect(bundled.site.heroSlides.map((s) => s.year)).toEqual([2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019]);
  });
});
