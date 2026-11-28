import type { SupabaseClient } from '@supabase/supabase-js';
import type { ContentKey } from '../content';
import { DEMO_KEY, MODE, readDemo, SUPABASE_ANON_KEY, SUPABASE_URL, writeDemo } from '../lib/backend';

export interface AdminUser { email: string; role: 'admin' | 'editor' }
export interface SavedMeta { updatedAt?: string; updatedBy?: string }

/** Everything the portal needs from a backend. Supabase in production, this browser in demo mode. */
export interface Store {
  mode: 'supabase' | 'demo';
  currentUser(): Promise<AdminUser | null>;
  onAuthChange(cb: () => void): () => void;
  sendLoginLink(email: string): Promise<{ error?: string; demoSignedIn?: boolean }>;
  signOut(): Promise<void>;
  load(): Promise<{ data: Partial<Record<ContentKey, unknown>>; meta: Partial<Record<ContentKey, SavedMeta>> }>;
  save(key: ContentKey, data: unknown): Promise<SavedMeta>;
  upload(file: File, folder: string): Promise<string>;
  resetDemo?(): void;
}

let client: SupabaseClient | null = null;
async function sb() {
  if (!client) {
    const { createClient } = await import('@supabase/supabase-js');
    client = createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!, { auth: { persistSession: true, detectSessionInUrl: true } });
  }
  return client;
}

const supabaseStore: Store = {
  mode: 'supabase',
  async currentUser() {
    const c = await sb();
    const { data } = await c.auth.getSession();
    const email = data.session?.user.email;
    if (!email) return null;
    // Only emails on the committee's admin list can edit; RLS enforces the same rule on every write.
    const { data: row } = await c.from('admins').select('email, role').eq('email', email.toLowerCase()).maybeSingle();
    if (!row) throw new Error(`${email} is not on the BSO admin list. Ask an admin to add you.`);
    return { email: row.email as string, role: row.role as AdminUser['role'] };
  },
  onAuthChange(cb) {
    let unsub = () => {};
    sb().then((c) => { const { data } = c.auth.onAuthStateChange(() => cb()); unsub = () => data.subscription.unsubscribe(); });
    return () => unsub();
  },
  async sendLoginLink(email) {
    const c = await sb();
    const { error } = await c.auth.signInWithOtp({ email, options: { emailRedirectTo: `${window.location.origin}/admin`, shouldCreateUser: false } });
    return error ? { error: error.message.includes('Signups not allowed') ? 'That email is not on the BSO admin list.' : error.message } : {};
  },
  async signOut() { await (await sb()).auth.signOut(); },
  async load() {
    const c = await sb();
    const { data, error } = await c.from('content').select('key, data, updated_at, updated_by');
    if (error) throw new Error(error.message);
    return {
      data: Object.fromEntries((data ?? []).map((r) => [r.key, r.data])),
      meta: Object.fromEntries((data ?? []).map((r) => [r.key, { updatedAt: r.updated_at as string, updatedBy: r.updated_by as string }])),
    };
  },
  async save(key, data) {
    const c = await sb();
    const { data: s } = await c.auth.getSession();
    const row = { key, data, updated_at: new Date().toISOString(), updated_by: s.session?.user.email ?? null };
    const { error } = await c.from('content').upsert(row);
    if (error) throw new Error(error.message);
    return { updatedAt: row.updated_at, updatedBy: row.updated_by ?? undefined };
  },
  async upload(file, folder) {
    const c = await sb();
    const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await c.storage.from('media').upload(path, file, { cacheControl: '31536000', contentType: file.type });
    if (error) throw new Error(error.message);
    return c.storage.from('media').getPublicUrl(path).data.publicUrl;
  },
};

const DEMO_USER = 'bso-demo-user';
const META_KEY = 'bso-demo-meta-v1';
const listeners = new Set<() => void>();
const readMeta = (): Partial<Record<ContentKey, SavedMeta>> => { try { return JSON.parse(localStorage.getItem(META_KEY) ?? '{}'); } catch { return {}; } };

const demoStore: Store = {
  mode: 'demo',
  async currentUser() { const e = sessionStorage.getItem(DEMO_USER); return e ? { email: e, role: 'admin' } : null; },
  onAuthChange(cb) { listeners.add(cb); return () => listeners.delete(cb); },
  async sendLoginLink(email) { sessionStorage.setItem(DEMO_USER, email); listeners.forEach((l) => l()); return { demoSignedIn: true }; },
  async signOut() { sessionStorage.removeItem(DEMO_USER); listeners.forEach((l) => l()); },
  async load() { return { data: readDemo() as Partial<Record<ContentKey, unknown>>, meta: readMeta() }; },
  async save(key, data) {
    writeDemo(key, data);
    const meta = { updatedAt: new Date().toISOString(), updatedBy: sessionStorage.getItem(DEMO_USER) ?? undefined };
    localStorage.setItem(META_KEY, JSON.stringify({ ...readMeta(), [key]: meta }));
    return meta;
  },
  async upload(file) {
    if (file.size > 1_500_000) throw new Error('In demo mode photos must be under 1.5 MB. The live portal takes up to 10 MB.');
    return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = () => rej(new Error('Could not read the file')); r.readAsDataURL(file); });
  },
  resetDemo() { localStorage.removeItem(DEMO_KEY); localStorage.removeItem(META_KEY); window.dispatchEvent(new Event('bso-content-changed')); },
};

export const store: Store = MODE === 'supabase' ? supabaseStore : demoStore;
