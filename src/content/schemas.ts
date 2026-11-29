import { z } from 'zod';
import type { ContentKey } from './index';

const iso = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date like 2027-04-12');
const time = z.string().regex(/^\d{2}:\d{2}$/, 'Use 24-hour time like 18:00');
const slug = z.string().regex(/^[a-z0-9-]+$/, 'Lowercase letters, numbers and dashes only');
const url = z.string().url('Enter a full link starting with https://');
const opt = <T extends z.ZodTypeAny>(s: T) => z.preprocess((v) => (v === '' || v === null ? undefined : v), s.optional());
/** The database row id on list items; absent on new items and in the bundled files. */
const id = opt(z.string().uuid());

const tier = z.object({
  id: slug, name: z.string().min(1, 'Required'), priceCad: z.number({ invalid_type_error: 'Enter a price' }).int().positive('Must be more than 0'),
  period: z.enum(['year', 'event']), covers: opt(z.string()), benefits: z.array(z.string().min(1)), paymentUrl: url, featured: opt(z.boolean()),
});
const legalDoc = z.object({ title: z.string().min(1), intro: z.string().min(1), sections: z.array(z.tuple([z.string().min(1), z.array(z.string().min(1))])) });

/** One schema per content file. Used by the tests, the build and the admin portal's Save. */
export const schemas: Record<ContentKey, z.ZodTypeAny> = {
  events: z.array(z.object({
    id, slug, title: z.string().min(2, 'Required'), date: z.preprocess((v) => (v === '' || v === undefined ? null : v), iso.nullable()),
    dateHint: opt(z.string()), startTime: opt(time), endTime: opt(time), venue: z.string().min(1, 'Required'), address: z.string().min(1, 'Required'),
    mapUrl: opt(url), image: opt(z.string()), description: opt(z.string()), registerUrl: opt(url), membersOnly: z.boolean(),
  })).superRefine((list, ctx) => {
    const seen = new Set<string>();
    list.forEach((e, i) => { if (seen.has(e.slug)) ctx.addIssue({ code: 'custom', path: [i, 'slug'], message: 'Another event already uses this web address' }); seen.add(e.slug); });
  }),
  committee: z.array(z.object({
    id, name: z.string().min(1, 'Required'), role: z.string().min(1, 'Required'), group: z.enum(['executive', 'committee', 'trustee', 'support']),
    photo: opt(z.string()), email: opt(z.string().email('Enter a valid email')), phone: opt(z.string()),
    term: z.string().regex(/^\d{4}-\d{4}$/, 'Use a term like 2026-2027'), order: z.number().int(),
  })),
  sponsors: z.array(z.object({ id, name: z.string().min(1, 'Required'), tier: z.enum(['title-platinum', 'diamond', 'gold', 'silver']), logo: opt(z.string()), websiteUrl: opt(url), term: z.string().min(1, 'Required') })),
  galleries: z.array(z.object({ id, slug, title: z.string().min(1, 'Required'), year: z.number().int().min(1971).max(2100), cover: opt(z.string()), photos: z.array(z.string()), photoCount: opt(z.number().int()), videoUrl: opt(url), downloadUrl: opt(url) }))
    .superRefine((list, ctx) => {
      const seen = new Set<string>();
      list.forEach((g, i) => { if (seen.has(g.slug)) ctx.addIssue({ code: 'custom', path: [i, 'slug'], message: 'Another album already uses this web address' }); seen.add(g.slug); });
    }),
  pricing: z.object({
    memberships: z.array(tier).min(1), sponsorships: z.array(tier).min(1),
    donation: z.object({ suggested: z.array(z.number().int().positive()), paymentUrl: url }),
    debitOnlyNote: z.boolean(), benefitsPendingNote: z.string(),
  }),
  site: z.object({
    name: z.string().min(1), logo: opt(z.string()), historyPhoto: opt(z.string()), tagline: z.string().min(1), founded: z.number().int(), email: z.string().email(), phone: opt(z.string()), mailingAddress: z.string().min(1),
    social: z.object({ facebook: url, instagram: url }),
    heroSlides: z.array(z.object({ year: z.number().int(), title: z.string().min(1), image: opt(z.string()) })).min(1),
    president: z.object({ name: z.string().min(1), term: z.string().min(1), photo: opt(z.string()), opening: z.string().min(1), summary: z.string().min(1), message: opt(z.string()) }),
    siteUrl: url,
  }),
  legal: z.object({ disclaimer: legalDoc, privacy: legalDoc }),
};
