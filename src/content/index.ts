import type { BsoEvent, CommitteeMember, Gallery, Pricing, SiteSettings, Sponsor } from './types';
import eventsJson from './events.json';
import committeeJson from './committee.json';
import sponsorsJson from './sponsors.json';
import galleriesJson from './galleries.json';
import pricingJson from './pricing.json';
import siteJson from './site.json';
import legalJson from './legal.json';

// Content files are edited by volunteers in the CMS (public/admin). The casts are
// checked by src/test/content.test.ts, which validates every file against Zod schemas.
export const events = eventsJson as BsoEvent[];
export const committee = committeeJson as CommitteeMember[];
export const sponsors = sponsorsJson as Sponsor[];
export const galleries = galleriesJson as Gallery[];
export const pricing = pricingJson as Pricing;
export const site = siteJson as SiteSettings;

export interface LegalDoc { title: string; intro: string; sections: [string, string[]][] }
export const legal = legalJson as unknown as { disclaimer: LegalDoc; privacy: LegalDoc };

export type ContentKey = 'events' | 'committee' | 'sponsors' | 'galleries' | 'pricing' | 'site' | 'legal';
export const CONTENT_KEYS: ContentKey[] = ['events', 'committee', 'sponsors', 'galleries', 'pricing', 'site', 'legal'];

export interface ContentBundle {
  events: BsoEvent[];
  committee: CommitteeMember[];
  sponsors: Sponsor[];
  galleries: Gallery[];
  pricing: Pricing;
  site: SiteSettings;
  legal: { disclaimer: LegalDoc; privacy: LegalDoc };
}

/** The content shipped with the build: the fallback whenever live content cannot load. */
export const bundled: ContentBundle = { events, committee, sponsors, galleries, pricing, site, legal };
