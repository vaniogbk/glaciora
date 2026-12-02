// npm run cover:data : récupère les « produits phares » de l'accueil du site (GET /api/catalogue/home, champ featured :
// les produits cochés « Produit phare (accueil) » dans l'admin), avec leurs photos, prix et noms traduits
// (apps/web/src/i18n/catalogue/<langue>.ts, comme sur le site). Sert aux couvertures (miniatures) des publicités.
// Rien n'est inventé : la couverture montre ce que l'accueil du site montre, au prix du moment du rendu.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SITE = process.env.SITE_URL ?? 'https://www.glaciora.online';
const CATALOGUE_I18N = path.join(ROOT, '..', 'apps', 'web', 'src', 'i18n', 'catalogue');
const LANGS = ['de', 'en', 'it', 'fi', 'sv', 'da', 'sk', 'cs', 'hr', 'sl', 'ro', 'es', 'pl', 'pt', 'nb', 'lt', 'ka'];

async function getJson(url) {
  const res = await fetch(url, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

async function download(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, Buffer.from(await res.arrayBuffer()));
}

/** Bloc `names: { 'slug': 'Nom', … }` d'un fichier de traduction du catalogue (texte TypeScript, lu sans l'exécuter). */
async function translatedNames(lang) {
  const source = await readFile(path.join(CATALOGUE_I18N, `${lang}.ts`), 'utf8');
  const block = source.match(/\n  names: \{([\s\S]*?)\n  \},/);
  const names = {};
  if (!block) return names;
  for (const [, slug, value] of block[1].matchAll(/'([^']+)':\s*'((?:[^'\\]|\\.)*)'/g)) names[slug] = value.replace(/\\'/g, "'");
  return names;
}

const home = await getJson(`${SITE}/api/catalogue/home`);
const featured = home.featured ?? [];
if (featured.length < 4) throw new Error(`Trop peu de produits phares sur le site (${featured.length})`);
const i18n = Object.fromEntries(await Promise.all(LANGS.map(async (l) => [l, await translatedNames(l)])));

await rm(path.join(ROOT, 'public', 'featured'), { recursive: true, force: true });
const products = [];
for (const p of featured) {
  if (!p.image) throw new Error(`Produit phare sans photo : ${p.slug}`);
  const file = `featured/${p.slug}${path.extname(p.image.url) || '.webp'}`;
  await download(`${SITE}${p.image.url}`, path.join(ROOT, 'public', file));
  const names = { fr: p.name };
  for (const l of LANGS) names[l] = i18n[l][p.slug] ?? p.name;
  products.push({ slug: p.slug, brand: p.brand, name: p.name, names, sport: p.sport, priceFromCents: p.priceFromCents, hasPriceRange: p.hasPriceRange, image: file });
}

await mkdir(path.join(ROOT, 'src', 'data'), { recursive: true });
await writeFile(path.join(ROOT, 'src', 'data', 'featured.json'), JSON.stringify({ fetchedAt: new Date().toISOString(), products }, null, 2) + '\n');
console.log(`${products.length} produits phares récupérés depuis ${SITE}`);
for (const p of products) {
  const missing = LANGS.filter((l) => p.names[l] === p.name && /\(/.test(p.name));
  console.log(`- ${p.brand} ${p.name} : ${(p.priceFromCents / 100).toFixed(2)} €${p.hasPriceRange ? ' (à partir de)' : ''}${missing.length ? ` — nom non traduit : ${missing.join(', ')}` : ''}`);
}
