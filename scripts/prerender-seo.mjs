import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build as esbuild } from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

// Bundle TS data modules into a temp ESM file using Vite's built-in esbuild
const tmpFile = path.join(os.tmpdir(), `chehr-seo-data-${Date.now()}.mjs`);
await esbuild({
  stdin: {
    contents: `export { ATLAS_ENTITIES } from './src/data/entities';\nexport { ATLAS_STORIES } from './src/data/stories';`,
    resolveDir: ROOT,
    loader: 'ts',
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: tmpFile,
});
const { ATLAS_ENTITIES, ATLAS_STORIES } = await import(pathToFileURL(tmpFile).href);
fs.rmSync(tmpFile, { force: true });
const SITE_ORIGIN = 'https://mahbodbe.github.io/chehr';
const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/og-image.jpg`;
const TODAY = new Date().toISOString().slice(0, 10);

// Inject live counts into dist/index.html so meta/noscript never drift from data
const faNum = (n) => String(n).replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
const imgCount = fs.existsSync(path.join(ROOT, 'public', 'images'))
  ? fs.readdirSync(path.join(ROOT, 'public', 'images')).filter((f) => f.endsWith('.webp')).length
  : 98;
const distIndex = path.join(DIST, 'index.html');
if (fs.existsSync(distIndex)) {
  let html = fs.readFileSync(distIndex, 'utf8');
  html = html
    .replace(/۲۸۸ جُستار/g, `${faNum(ATLAS_ENTITIES.length)} جُستار`)
    .replace(/۴۴ داستان/g, `${faNum(ATLAS_STORIES.length)} داستان`)
    .replace(/۹۸ نگاره‌ی/g, `${faNum(imgCount)} نگاره‌ی`)
    .replace(/og-image\.png/g, 'og-image.jpg');
  fs.writeFileSync(distIndex, html, 'utf8');
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripMd(str) {
  return String(str).replace(/\*\*([^*]+)\*\*/g, '$1');
}

function resolveOgImage(imgUrl) {
  if (!imgUrl) return DEFAULT_OG_IMAGE;
  if (imgUrl.startsWith('http')) return imgUrl;
  return `${SITE_ORIGIN}/${imgUrl.replace(/^\.\//, '')}`;
}

function renderStaticPage({
  title,
  subtitle,
  nativeScript,
  era,
  description,
  canonicalUrl,
  ogImage,
  redirectHash,
  ctaLabel,
}) {
  const cleanDesc = stripMd(description);
  const fullTitle = `${title} | چِهر`;
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    alternativeHeadline: subtitle,
    description: cleanDesc,
    inLanguage: 'fa',
    image: ogImage,
    url: canonicalUrl,
    author: { '@type': 'Person', name: 'Mahbod BemaniCham' },
    publisher: { '@type': 'Organization', name: 'چِهر (Chehr)', url: `${SITE_ORIGIN}/` },
  });

  return `<!doctype html>
<html lang="fa" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escHtml(fullTitle)}</title>
    <meta name="description" content="${escHtml(cleanDesc)}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href="${escHtml(canonicalUrl)}" />
    <meta property="og:type" content="article" />
    <meta property="og:locale" content="fa_IR" />
    <meta property="og:site_name" content="چِهر | Chehr" />
    <meta property="og:url" content="${escHtml(canonicalUrl)}" />
    <meta property="og:title" content="${escHtml(fullTitle)}" />
    <meta property="og:description" content="${escHtml(cleanDesc)}" />
    <meta property="og:image" content="${escHtml(ogImage)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escHtml(fullTitle)}" />
    <meta name="twitter:description" content="${escHtml(cleanDesc)}" />
    <meta name="twitter:image" content="${escHtml(ogImage)}" />
    <script type="application/ld+json">${jsonLd}</script>
    <script>
      if (!/bot|crawl|spider|slurp|telegram|twitter|whatsapp|facebook|linkedin|discord/i.test(navigator.userAgent)) {
        window.location.replace('../../#${redirectHash}');
      }
    </script>
    <style>
      body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:24px;background:#141210;color:#f1e9dc;font-family:system-ui,-apple-system,sans-serif;line-height:1.9}
      main{max-width:680px;width:100%;background:#1d1916;border:1px solid rgba(200,155,84,.28);border-radius:16px;padding:28px}
      h1{margin:0 0 6px;color:#c89b54;font-size:1.55rem}
      .meta{color:#a69c8e;font-size:.9rem;margin:0 0 14px}
      p{margin:0 0 18px}
      a{display:inline-block;padding:10px 20px;border-radius:10px;background:#c89b54;color:#141210;font-weight:700;text-decoration:none}
    </style>
  </head>
  <body>
    <main>
      <h1>${escHtml(title)}</h1>
      <p class="meta">${escHtml(subtitle)}${nativeScript ? ` — ${escHtml(nativeScript)}` : ''}${era ? ` · ${escHtml(era)}` : ''}</p>
      <p>${escHtml(cleanDesc)}</p>
      <a href="../../#${redirectHash}">${escHtml(ctaLabel)}</a>
    </main>
  </body>
</html>
`;
}

if (!fs.existsSync(DIST)) {
  console.error('dist/ directory not found. Run vite build first.');
  process.exit(1);
}

const sitemapUrls = [
  { loc: `${SITE_ORIGIN}/`, priority: '1.0', changefreq: 'weekly' },
];

for (const e of ATLAS_ENTITIES) {
  const dir = path.join(DIST, 'entity', e.id);
  fs.mkdirSync(dir, { recursive: true });
  const canonicalUrl = `${SITE_ORIGIN}/entity/${e.id}/`;
  const html = renderStaticPage({
    title: e.title,
    subtitle: e.subtitle,
    nativeScript: e.nativeScript,
    era: e.era,
    description: `${e.title} — ${e.summary}`,
    canonicalUrl,
    ogImage: resolveOgImage(e.image?.url),
    redirectHash: `entity/${encodeURIComponent(e.id)}`,
    ctaLabel: `مشاهده‌ی پرونده‌ی کامل «${e.title}» در اطلس چِهر`,
  });
  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
  sitemapUrls.push({ loc: canonicalUrl, priority: '0.8', changefreq: 'monthly' });
}

for (const s of ATLAS_STORIES) {
  const dir = path.join(DIST, 'story', s.id);
  fs.mkdirSync(dir, { recursive: true });
  const canonicalUrl = `${SITE_ORIGIN}/story/${s.id}/`;
  const html = renderStaticPage({
    title: s.title,
    subtitle: s.subtitle,
    description: s.summary,
    canonicalUrl,
    ogImage: resolveOgImage(s.image),
    redirectHash: `story/${encodeURIComponent(s.id)}`,
    ctaLabel: `خواندن داستان کامل «${s.title}» در چِهر`,
  });
  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
  sitemapUrls.push({ loc: canonicalUrl, priority: '0.7', changefreq: 'monthly' });
}

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemapXml, 'utf8');

console.log(
  `SEO prerender COMPLETE: ${ATLAS_ENTITIES.length} entity pages + ${ATLAS_STORIES.length} story pages + sitemap.xml (${sitemapUrls.length} URLs).`
);
