// Renders every route to static HTML so pages are crawlable and paint before JS loads.
// With Supabase configured, the latest content from the admin portal is baked in.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const { render, pathsFor, bundled } = await import(pathToFileURL(path.join(root, 'dist-ssr', 'entry-server.js')).href);

let content = bundled;
const { VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: key } = process.env;
if (url && key) {
  try {
    const res = await fetch(`${url}/rest/v1/rpc/get_site_content`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: '{}',
    });
    if (!res.ok) throw new Error(String(res.status));
    const live = await res.json();
    content = { ...bundled, ...live };
    console.log(`Using live content from Supabase (${Object.keys(live).length} sections)`);
  } catch (e) {
    console.warn(`Supabase unavailable (${e.message}); prerendering the bundled content`);
  }
}

const paths = pathsFor(content);
const site = content.site.siteUrl;
const fill = (r) => template.replace('<!--head-->', r.head).replace('<!--app-->', r.html);

for (const url of paths) {
  const out = url === '/' ? path.join(dist, 'index.html') : path.join(dist, url, 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, fill(await render(url, content)));
}
fs.writeFileSync(path.join(dist, '404.html'), fill(await render('/this-page-does-not-exist', content)));
// The admin portal is a client-only page.
fs.mkdirSync(path.join(dist, 'admin'), { recursive: true });
fs.writeFileSync(path.join(dist, 'admin', 'index.html'), template.replace('<!--head-->', '<title>BSO admin</title><meta name="robots" content="noindex" />').replace('<!--app-->', ''));

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
    .map((p) => `  <url><loc>${site}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true });
console.log(`Prerendered ${paths.length} pages + 404, admin shell and sitemap.xml`);
