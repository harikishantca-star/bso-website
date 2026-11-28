import type { BsoEvent, EventStatus } from '../content/types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function parseDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

function startOfToday(now: Date): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/** Status is always derived from the date: an event is upcoming through the end of its day. */
export function eventStatus(e: BsoEvent, now: Date = new Date()): EventStatus {
  if (!e.date) return 'upcoming';
  return parseDate(e.date) >= startOfToday(now) ? 'upcoming' : 'ended';
}

export function splitEvents(list: BsoEvent[], now: Date = new Date()) {
  const key = (e: BsoEvent) => (e.date ? parseDate(e.date).getTime() : Number.POSITIVE_INFINITY);
  const upcoming = list.filter((e) => eventStatus(e, now) === 'upcoming').sort((a, b) => key(a) - key(b));
  const past = list.filter((e) => eventStatus(e, now) === 'ended').sort((a, b) => key(b) - key(a));
  return { upcoming, past };
}

export function formatTime(t: string): string {
  const [h = 0, m = 0] = t.split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

export function timeRange(e: BsoEvent): string {
  if (!e.startTime) return '';
  return e.endTime ? `${formatTime(e.startTime)} to ${formatTime(e.endTime)}` : `${formatTime(e.startTime)} onwards`;
}

export function longDate(e: BsoEvent): string {
  if (!e.date) return e.dateHint ? `${e.dateHint}, date to be announced` : 'Date to be announced';
  const d = parseDate(e.date);
  return `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

export function dateTile(e: BsoEvent): { mon: string; day: string } {
  if (!e.date) return { mon: e.dateHint ? e.dateHint.slice(0, 3).toUpperCase() : 'DATE', day: 'TBA' };
  const d = parseDate(e.date);
  return { mon: (MONTHS[d.getMonth()] ?? '').toUpperCase(), day: String(d.getDate()) };
}

export function mapLink(e: BsoEvent): string {
  return e.mapUrl ?? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.venue}, ${e.address}`)}`;
}

/** An .ics file for "Add to calendar". Times are local (floating) Toronto time. */
export function toIcs(e: BsoEvent, siteUrl: string): string | null {
  if (!e.date) return null;
  const day = e.date.replace(/-/g, '');
  const t = (x: string) => x.replace(':', '') + '00';
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Brahmin Samaj of Ontario//Events//EN', 'BEGIN:VEVENT',
    `UID:${e.slug}@brahminsamajontario.org`,
    e.startTime ? `DTSTART;TZID=America/Toronto:${day}T${t(e.startTime)}` : `DTSTART;VALUE=DATE:${day}`,
    ...(e.endTime ? [`DTEND;TZID=America/Toronto:${day}T${t(e.endTime)}`] : []),
    `SUMMARY:BSO ${e.title}`, `LOCATION:${e.venue}\\, ${e.address}`, `URL:${siteUrl}/events/${e.slug}`,
    'END:VEVENT', 'END:VCALENDAR',
  ];
  return lines.join('\r\n');
}
