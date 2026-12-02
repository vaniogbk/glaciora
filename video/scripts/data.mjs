// npm run data : récupère les produits montrés dans la vidéo (nom, marque, prix réels) et leurs photos depuis le site
// en ligne, ainsi que le nom traduit de chaque produit (apps/web/src/i18n/catalogue/<langue>.ts, comme sur le site).
// Rien n'est inventé : la vidéo affiche ce que le site vend, au prix du moment du rendu.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SITE = process.env.SITE_URL ?? 'https://www.glaciora.online';
const CATALOGUE_I18N = path.join(ROOT, '..', 'apps', 'web', 'src', 'i18n', 'catalogue');

// Vidéo de Noël 2026 : vêtements de marque ajoutés au catalogue (ski), puis matériel de hockey récent.
// Le ski d'abord, le hockey ensuite (le fond de la vidéo passe du ski au hockey au premier produit de hockey).
const SELECTION = [
  'rossignol-hero-insulated-veste-homme',
  'picture-exa-veste-femme',
  'picture-object-veste-homme',
  'rossignol-staci-insulated-veste-femme',
  'rossignol-hero-insulated-pantalon-homme',
  'bauer-supreme-f30-patins-senior',
  'ccm-70-combo-casque-de-hockey-avec-grille',
  'ccm-tacks-xr80-gants-de-hockey-senior',
];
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

const catalogue = [];
for (let page = 1; ; page++) {
  const list = await getJson(`${SITE}/api/catalogue/products?pageSize=48&page=${page}`);
  catalogue.push(...list.items);
  if (page >= list.totalPages) break;
}
const bySlug = new Map(catalogue.map((p) => [p.slug, p]));
const i18n = Object.fromEntries(await Promise.all(LANGS.map(async (l) => [l, await translatedNames(l)])));

await rm(path.join(ROOT, 'public', 'products'), { recursive: true, force: true });
const products = [];
for (const slug of SELECTION) {
  const p = bySlug.get(slug);
  if (!p) throw new Error(`Produit absent du site : ${slug}`);
  if (!p.image) throw new Error(`Produit sans photo : ${slug}`);
  const file = `products/${p.slug}${path.extname(p.image.url) || '.webp'}`;
  await download(`${SITE}${p.image.url}`, path.join(ROOT, 'public', file));
  const names = { fr: p.name };
  for (const l of LANGS) names[l] = i18n[l][slug] ?? p.name;
  products.push({ slug: p.slug, brand: p.brand, name: p.name, names, sport: p.sport, priceFromCents: p.priceFromCents, hasPriceRange: p.hasPriceRange, image: file });
}

const homeImages = JSON.parse(await readFile(path.join(ROOT, '..', 'apps', 'web', 'src', 'data', 'home-images.json'), 'utf8'));
const visuals = {};
for (const [key, image] of Object.entries(homeImages)) {
  if (!image || typeof image !== 'object' || !image.src) continue;
  const file = `visuals/${key}${path.extname(image.src)}`;
  await download(`${SITE}${image.src}`, path.join(ROOT, 'public', file));
  visuals[key] = file;
}

await mkdir(path.join(ROOT, 'src', 'data'), { recursive: true });
await writeFile(path.join(ROOT, 'src', 'data', 'products.json'), JSON.stringify({ fetchedAt: new Date().toISOString(), products, visuals }, null, 2) + '\n');
console.log(`${products.length} produits et ${Object.keys(visuals).length} visuels récupérés depuis ${SITE}`);
for (const p of products) {
  const missing = LANGS.filter((l) => p.names[l] === p.name && /\(/.test(p.name));
  console.log(`- ${p.brand} ${p.name} : ${(p.priceFromCents / 100).toFixed(2)} €${p.hasPriceRange ? ' (à partir de)' : ''}${missing.length ? ` — nom non traduit : ${missing.join(', ')}` : ''}`);
}
