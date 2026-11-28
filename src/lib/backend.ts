import type { ContentBundle, ContentKey } from '../content';

/**
 * Where live content comes from.
 * - Supabase: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set (production).
 * - Demo: no Supabase configured. The admin portal saves to this browser's localStorage,
 *   and the public pages read it too, so the preview shows edits end to end.
 */
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const MODE: 'supabase' | 'demo' = SUPABASE_URL && SUPABASE_ANON_KEY ? 'supabase' : 'demo';
export const DEMO_KEY = 'bso-demo-content-v1';

export type LiveContent = Partial<ContentBundle>;

export function readDemo(): LiveContent {
  try { return JSON.parse(localStorage.getItem(DEMO_KEY) ?? '{}') as LiveContent; } catch { return {}; }
}
export function writeDemo(key: ContentKey, data: unknown) {
  const all = readDemo() as Record<string, unknown>;
  all[key] = data;
  localStorage.setItem(DEMO_KEY, JSON.stringify(all));
  window.dispatchEvent(new Event('bso-content-changed'));
}

/** Reads every content row with one plain REST call, so the public site never loads the Supabase SDK. */
export async function loadLive(): Promise<LiveContent> {
  if (MODE === 'demo') return readDemo();
  const res = await fetch(`${SUPABASE_URL}/rest/v1/content?select=key,data`, {
    headers: { apikey: SUPABASE_ANON_KEY!, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
  });
  if (!res.ok) throw new Error(`content ${res.status}`);
  const rows = (await res.json()) as { key: ContentKey; data: unknown }[];
  return Object.fromEntries(rows.map((r) => [r.key, r.data])) as LiveContent;
}
