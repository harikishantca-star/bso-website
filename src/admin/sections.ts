import type { ContentKey } from '../content';
import type { IconName } from '../components/Icon';
import type { Field, Obj } from './FormEngine';

export interface SectionDef {
  key: ContentKey;
  label: string;
  icon: IconName;
  blurb: string;
  sitePath: string;
  root: Field;
}

const term = () => {
  const y = new Date().getMonth() >= 3 ? new Date().getFullYear() : new Date().getFullYear() - 1;
  return `${y}-${y + 1}`;
};
const fmtDate = (d?: unknown) => {
  if (!d || typeof d !== 'string') return 'Date to be announced';
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y!, m! - 1, day).toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
};
const s = (v: unknown) => (typeof v === 'string' ? v : '');

const tierFields: Field[] = [
  { kind: 'text', name: 'name', label: 'Name', required: true, half: true },
  { kind: 'slug', name: 'id', label: 'ID', required: true, half: true, hint: 'Used inside the site; rarely changed' },
  { kind: 'number', name: 'priceCad', label: 'Price', prefix: 'CAD $', required: true, half: true, hint: 'The Buy button shows this exact amount' },
  { kind: 'select', name: 'period', label: 'Charged per', required: true, half: true, options: [{ value: 'year', label: 'Year' }, { value: 'event', label: 'Event' }] },
  { kind: 'text', name: 'covers', label: 'What it covers', hint: 'e.g. For one household, or Navratri and Diwali' },
  { kind: 'url', name: 'paymentUrl', label: 'Square checkout link', required: true, hint: 'Paste the link from Square. Buyers open it in a new tab.' },
  { kind: 'stringList', name: 'benefits', label: 'Benefits', itemLabel: 'Benefit' },
  { kind: 'boolean', name: 'featured', label: 'Highlight this tier', hint: 'Shown on maroon as the recommended choice' },
];

export const SECTIONS: SectionDef[] = [
  {
    key: 'events', label: 'Events', icon: 'calendar', sitePath: '/events',
    blurb: 'Add each gathering once. It moves to Past events by itself the day after.',
    root: {
      kind: 'list', name: 'events', label: 'Events', addLabel: 'New event',
      itemTitle: (v) => s(v.title), itemMeta: (v) => `${fmtDate(v.date)} · ${s(v.venue)}`, itemThumb: (v) => v.image as string | undefined,
      newItem: () => ({ title: '', slug: '', date: null, venue: 'Venue to be announced', address: 'Greater Toronto Area', membersOnly: true }),
      fields: [
        { kind: 'text', name: 'title', label: 'Event name', required: true },
        { kind: 'slug', name: 'slug', label: 'Web address', required: true, hint: 'e.g. diwali-dinner-2027 → /events/diwali-dinner-2027' },
        { kind: 'date', name: 'date', label: 'Date', half: true, hint: 'Leave empty while the date is to be announced' },
        { kind: 'text', name: 'dateHint', label: 'Month, while no date', half: true, placeholder: 'April 2027' },
        { kind: 'time', name: 'startTime', label: 'Starts', half: true },
        { kind: 'time', name: 'endTime', label: 'Ends', half: true, hint: 'Leave empty for “onwards”' },
        { kind: 'text', name: 'venue', label: 'Venue', required: true, half: true },
        { kind: 'text', name: 'address', label: 'Street and city', required: true, half: true },
        { kind: 'url', name: 'mapUrl', label: 'Map link', hint: 'If empty, directions search Google Maps for the venue' },
        { kind: 'textarea', name: 'description', label: 'Short description' },
        { kind: 'image', name: 'image', label: 'Event photo', folder: 'events' },
        { kind: 'url', name: 'registerUrl', label: 'Square registration link', hint: 'Leave empty to use the website’s registration form' },
        { kind: 'boolean', name: 'membersOnly', label: 'Paid members only', hint: 'Shows the members-only notice on the event page' },
      ],
    },
  },
  {
    key: 'committee', label: 'Committee', icon: 'users', sitePath: '/about-us/committee',
    blurb: 'After each AGM, add the new term. Past terms stay visible in the term selector.',
    root: {
      kind: 'list', name: 'committee', label: 'Committee members', addLabel: 'New member',
      itemTitle: (v) => s(v.name), itemMeta: (v) => `${s(v.role)} · ${s(v.term).replace('-', '–')}`, itemThumb: (v) => v.photo as string | undefined,
      newItem: () => ({ name: '', role: 'Committee Member', group: 'committee', term: term(), order: 99 }),
      hint: 'The order here is the order on the website, within each group.',
      fields: [
        { kind: 'text', name: 'name', label: 'Full name', required: true, half: true },
        { kind: 'text', name: 'role', label: 'Role', required: true, half: true },
        { kind: 'select', name: 'group', label: 'Group', required: true, half: true, options: [
          { value: 'executive', label: 'Executive' }, { value: 'committee', label: 'Committee Members' }, { value: 'trustee', label: 'Trustees' }, { value: 'support', label: 'Support Team' }] },
        { kind: 'text', name: 'term', label: 'Term', required: true, half: true, placeholder: '2026-2027' },
        { kind: 'image', name: 'photo', label: 'Portrait', folder: 'committee' },
        { kind: 'email', name: 'email', label: 'Email', half: true, hint: 'Only with this member’s written approval' },
        { kind: 'text', name: 'phone', label: 'Phone', half: true, hint: 'Only with this member’s written approval' },
      ],
    },
  },
  {
    key: 'sponsors', label: 'Sponsors', icon: 'star', sitePath: '/about-us/our-sponsors',
    blurb: 'Title Platinum and Diamond sponsors also appear on the home page.',
    root: {
      kind: 'list', name: 'sponsors', label: 'Sponsors', addLabel: 'New sponsor',
      itemTitle: (v) => s(v.name), itemMeta: (v) => `${({ 'title-platinum': 'Title Platinum', diamond: 'Diamond', gold: 'Gold', silver: 'Silver' } as Record<string, string>)[s(v.tier)] ?? ''} · ${s(v.term)}`,
      itemThumb: (v) => v.logo as string | undefined,
      newItem: () => ({ name: '', tier: 'gold', term: String(new Date().getFullYear()) }),
      fields: [
        { kind: 'text', name: 'name', label: 'Business or family name', required: true },
        { kind: 'select', name: 'tier', label: 'Tier', required: true, half: true, options: [
          { value: 'title-platinum', label: 'Title Platinum' }, { value: 'diamond', label: 'Diamond' }, { value: 'gold', label: 'Gold' }, { value: 'silver', label: 'Silver' }] },
        { kind: 'text', name: 'term', label: 'Season', required: true, half: true, placeholder: '2027' },
        { kind: 'image', name: 'logo', label: 'Logo', folder: 'sponsors' },
        { kind: 'url', name: 'websiteUrl', label: 'Website', hint: 'The logo links here' },
      ],
    },
  },
  {
    key: 'galleries', label: 'Photo albums', icon: 'image', sitePath: '/media',
    blurb: 'One album per event. Upload many photos at once; drag order with the arrows.',
    root: {
      kind: 'list', name: 'galleries', label: 'Albums', addLabel: 'New album',
      itemTitle: (v) => `${s(v.title)} ${v.year ?? ''}`, itemMeta: (v) => `${(v.photos as unknown[] | undefined)?.length ?? 0} photos`,
      itemThumb: (v) => (v.cover as string | undefined) ?? (v.photos as string[] | undefined)?.[0],
      newItem: () => ({ title: '', slug: '', year: new Date().getFullYear(), photos: [] }),
      fields: [
        { kind: 'text', name: 'title', label: 'Album title', required: true, half: true, placeholder: 'Navratri Garba' },
        { kind: 'number', name: 'year', label: 'Year', required: true, half: true },
        { kind: 'slug', name: 'slug', label: 'Web address', required: true, hint: 'e.g. navratri-garba-2027' },
        { kind: 'image', name: 'cover', label: 'Cover photo', folder: 'albums', hint: 'If empty, the first photo is used' },
        { kind: 'imageList', name: 'photos', label: 'Photos', folder: 'albums' },
        { kind: 'url', name: 'videoUrl', label: 'YouTube video', hint: 'Shown above the photos' },
        { kind: 'url', name: 'downloadUrl', label: 'Download link', hint: 'A shared Google Drive, Dropbox or OneDrive folder, or a .zip file. Shows a “Download album” button. Share the folder so anyone with the link can view.' },
      ],
    },
  },
  {
    key: 'pricing', label: 'Prices and payments', icon: 'tag', sitePath: '/get-involved/memberships',
    blurb: 'Change a price here and every button on the site updates with it.',
    root: {
      kind: 'object', name: 'pricing', label: 'Prices', fields: [
        { kind: 'list', name: 'memberships', label: 'Memberships', addLabel: 'New membership type', itemTitle: (v) => s(v.name), itemMeta: (v) => `$${v.priceCad ?? '?'} a ${s(v.period)}`, newItem: () => ({ id: '', name: '', priceCad: 0, period: 'year', benefits: [], paymentUrl: '' }), fields: tierFields },
        { kind: 'list', name: 'sponsorships', label: 'Sponsorship tiers', addLabel: 'New tier', itemTitle: (v) => s(v.name), itemMeta: (v) => `$${v.priceCad ?? '?'} an ${s(v.period) === 'year' ? 'year' : 'event'}`.replace('an year', 'a year'), newItem: () => ({ id: '', name: '', priceCad: 0, period: 'event', benefits: [], paymentUrl: '' }), fields: tierFields },
        { kind: 'object', name: 'donation', label: 'Donations', fields: [
          { kind: 'numberList', name: 'suggested', label: 'Suggested amounts', itemLabel: 'Amount', prefix: '$' },
          { kind: 'url', name: 'paymentUrl', label: 'Square donation link', required: true },
        ] },
        { kind: 'boolean', name: 'debitOnlyNote', label: 'Show “debit cards only” under payment buttons' },
        { kind: 'text', name: 'benefitsPendingNote', label: 'Note under benefit lists', hint: 'Clear this once the benefits are final' },
      ],
    },
  },
  {
    key: 'site', label: 'Home and site settings', icon: 'home', sitePath: '/',
    blurb: 'Home page slideshow, the President’s message, contact details and links.',
    root: {
      kind: 'object', name: 'site', label: 'Site', fields: [
        { kind: 'object', name: 'president', label: 'President’s message', fields: [
          { kind: 'text', name: 'name', label: 'Name', required: true, hint: 'Must match a name in Committee. Their term comes from there.' },
          { kind: 'image', name: 'photo', label: 'Portrait', folder: 'site', hint: 'If empty, their Committee portrait is used' },
          { kind: 'text', name: 'opening', label: 'Opening line (shown as a quote)', required: true },
          { kind: 'textarea', name: 'summary', label: 'Summary for the home page', required: true },
          { kind: 'textarea', name: 'message', label: 'Full message for the About page', hint: 'Leave a blank line between paragraphs' },
        ] },
        { kind: 'list', name: 'heroSlides', label: 'Home slideshow', addLabel: 'New slide', itemTitle: (v) => s(v.title), itemMeta: (v) => String(v.year ?? ''), itemThumb: (v) => v.image as string | undefined,
          newItem: () => ({ year: new Date().getFullYear(), title: `Committee ${new Date().getFullYear()}–${String(new Date().getFullYear() + 1).slice(2)}` }),
          hint: 'Newest first. Each slide has a year button under the photo.',
          fields: [
            { kind: 'number', name: 'year', label: 'Year', required: true, half: true },
            { kind: 'text', name: 'title', label: 'Title', required: true, half: true },
            { kind: 'image', name: 'image', label: 'Committee group photo', folder: 'slides' },
          ] },
        { kind: 'heading', name: 'h-about', label: 'About page' },
        { kind: 'image', name: 'historyPhoto', label: '“Our history” photo', folder: 'site', hint: 'An archive photo of an early BSO gathering, shown beside Our history on About Us. A placeholder shows until one is uploaded.' },
        { kind: 'heading', name: 'h-contact', label: 'Contact details' },
        { kind: 'text', name: 'email', label: 'Contact email', required: true, half: true },
        { kind: 'text', name: 'phone', label: 'Office phone', half: true, hint: 'Shown on Contact Us when filled in' },
        { kind: 'text', name: 'mailingAddress', label: 'Mailing address (street and city)', required: true },
        { kind: 'object', name: 'social', label: 'Social media', fields: [
          { kind: 'url', name: 'facebook', label: 'Facebook page', required: true, half: true },
          { kind: 'url', name: 'instagram', label: 'Instagram', required: true, half: true },
        ] },
        { kind: 'heading', name: 'h-identity', label: 'Logo, name and tagline' },
        { kind: 'image', name: 'logo', label: 'Logo', folder: 'site',
          hint: 'Shown in the header, footer, admin portal, browser tab and link previews. A square SVG or PNG with a transparent background works best (at least 512 × 512). Remove it to show the BSO initials again.' },
        { kind: 'text', name: 'name', label: 'Organization name', required: true, half: true },
        { kind: 'number', name: 'founded', label: 'Founded', required: true, half: true },
        { kind: 'text', name: 'tagline', label: 'Tagline', required: true },
        { kind: 'url', name: 'siteUrl', label: 'Website address', required: true },
      ],
    },
  },
  {
    key: 'legal', label: 'Legal pages', icon: 'file', sitePath: '/website-disclaimer',
    blurb: 'Website Disclaimer and Privacy policy. Have the legal advisor review changes.',
    root: {
      kind: 'object', name: 'legal', label: 'Legal', fields: (['disclaimer', 'privacy'] as const).map((d): Field => ({
        kind: 'object', name: d, label: d === 'disclaimer' ? 'Website Disclaimer and Terms' : 'Privacy policy', fields: [
          { kind: 'text', name: 'title', label: 'Page title', required: true },
          { kind: 'textarea', name: 'intro', label: 'Introduction', required: true },
          { kind: 'legalSections', name: 'sections', label: 'Sections' },
        ],
      })),
    },
  },
];

export const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
