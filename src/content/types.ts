export type EventStatus = 'upcoming' | 'ended'; // derived from date, never stored

export interface BsoEvent {
  id?: string; // database row id; absent in the bundled files
  slug: string;
  title: string;
  date: string | null; // ISO 'YYYY-MM-DD'; null while the date is still to be announced
  dateHint?: string; // e.g. 'April 2027' while date is null
  startTime?: string; // '09:00'
  endTime?: string;
  venue: string;
  address: string; // street and city
  mapUrl?: string;
  image?: string;
  description?: string;
  registerUrl?: string; // Square link; empty means use the on-site registration form
  membersOnly: boolean;
}

export type CommitteeGroup = 'executive' | 'committee' | 'trustee' | 'support';

export interface CommitteeMember {
  id?: string;
  name: string;
  role: string;
  group: CommitteeGroup;
  photo?: string;
  email?: string;
  phone?: string;
  term: string; // '2026-2027'
  order: number;
}

export type SponsorTier = 'title-platinum' | 'diamond' | 'gold' | 'silver';

export interface Sponsor {
  id?: string;
  name: string;
  tier: SponsorTier;
  logo?: string;
  websiteUrl?: string;
  term: string;
}

export interface PriceTier {
  id: string;
  name: string;
  priceCad: number;
  period: 'year' | 'event';
  covers?: string;
  benefits: string[];
  paymentUrl: string; // Square checkout link
  featured?: boolean;
}

export interface Pricing {
  memberships: PriceTier[];
  sponsorships: PriceTier[];
  donation: { suggested: number[]; paymentUrl: string };
  debitOnlyNote: boolean;
  benefitsPendingNote: string;
}

export interface Gallery {
  id?: string;
  slug: string;
  title: string;
  year: number;
  cover?: string;
  photos: string[];
  photoCount?: number; // used for placeholders until photos are uploaded
  videoUrl?: string;
  downloadUrl?: string; // link to download the whole album (Google Drive, Dropbox, a .zip)
}

export interface SiteSettings {
  name: string;
  logo?: string; // uploaded in the admin portal; the "BSO" initials stand in until then
  historyPhoto?: string; // the "Our history" photo on the About page
  tagline: string;
  founded: number;
  email: string;
  phone?: string;
  mailingAddress: string;
  social: { facebook: string; instagram: string };
  heroSlides: { year: number; title: string; image?: string }[];
  president: { name: string; term: string; photo?: string; opening: string; summary: string; message?: string };
  siteUrl: string;
}
