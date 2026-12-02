import React from 'react';
import { AbsoluteFill, Img, random, staticFile } from 'remotion';
import data from './data/featured.json';
import { FONT } from './fonts';
import { T, type Lang } from './i18n';

// Couverture (miniature) des publicités vidéo : les « produits phares » de l'accueil du site (npm run cover:data),
// avec photo, marque, nom traduit et prix réels. 1080 × 1920 comme les vidéos.
// Tout l'essentiel tient dans la zone 4:5 centrale (y 285 → 1635), seule visible dans les fils Facebook et Instagram.
const C = { marine: '#0A1A2F', glacier: '#14A3F2', deep: '#0A6FAD', frost: '#A9DEFB', snow: '#E8EEF4', white: '#FFFFFF', slate: '#5B6B80' };

type Product = (typeof data.products)[number];
const PRODUCTS: Product[] = data.products.slice(0, 8);

const SAFE_TOP = 300;
const SIDE = 40;
const GAP = 20;
const COLS = 3;
const TILE_W = (1080 - 2 * SIDE - (COLS - 1) * GAP) / COLS;

function fit(text: string, maxWidth: number, maxSize: number, k: number) {
  return Math.min(maxSize, Math.floor(maxWidth / Math.max(1, text.length * k)));
}

function price(cents: number, locale: string) {
  return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(cents / 100);
}

const oneLine: React.CSSProperties = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };

const Tile: React.FC<{ p: Product; lang: Lang; tileH: number }> = ({ p, lang, tileH }) => {
  const t = T[lang];
  // Nom traduit comme sur le site (« Hero Insulated (Herrenjacke) ») : modèle, puis type d'article.
  const full = (p.names as Partial<Record<Lang, string>>)[lang] ?? p.name;
  const parts = full.match(/^(.*?)\s*\((.+)\)$/);
  const model = parts ? parts[1] : full;
  const kind = parts ? parts[2].charAt(0).toUpperCase() + parts[2].slice(1) : t.sport[p.sport as 'SKI' | 'HOCKEY'];
  const inner = TILE_W - 32;
  return (
    <div style={{ width: TILE_W, height: tileH, borderRadius: 30, background: C.white, overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 18px 40px rgba(0,0,0,0.35)' }}>
      <div style={{ flex: 1, minHeight: 0, padding: '14px 14px 6px', display: 'flex', justifyContent: 'center' }}>
        <Img src={staticFile(p.image)} style={{ height: '100%', aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: 18 }} />
      </div>
      <div style={{ padding: '0 16px 16px', color: C.marine }}>
        <div style={{ ...oneLine, fontSize: Math.max(14, fit(p.brand, inner, 18, 0.8)), fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: C.deep }}>{p.brand}</div>
        <div style={{ ...oneLine, fontSize: Math.max(18, fit(model, inner, 25, 0.64)), fontWeight: 800, lineHeight: 1.2, marginTop: 2 }}>{model}</div>
        <div style={{ ...oneLine, fontSize: 17, fontWeight: 600, color: C.slate, marginTop: 1 }}>{kind}</div>
        <div style={{ ...oneLine, marginTop: 6, fontWeight: 900, fontSize: 31, letterSpacing: '-0.01em' }}>
          {p.hasPriceRange && <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: 0, marginRight: 7, color: C.slate }}>{t.from}</span>}
          {price(p.priceFromCents, t.locale)}
        </div>
      </div>
    </div>
  );
};

/** Dernière case : invitation à voir les idées cadeaux sur le site. */
const CtaTile: React.FC<{ lang: Lang; tileH: number }> = ({ lang, tileH }) => {
  const t = T[lang];
  return (
    <div
      style={{
        width: TILE_W,
        height: tileH,
        borderRadius: 30,
        background: `linear-gradient(160deg, ${C.glacier} 0%, ${C.deep} 100%)`,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 26,
        color: C.white,
        boxShadow: '0 18px 40px rgba(0,0,0,0.35)',
      }}
    >
      <Img src={staticFile('brand/symbole-sombre.svg')} style={{ width: 92, filter: 'brightness(0) invert(1)' }} />
      <div>
        <div style={{ fontSize: fit(t.noel.gifts.split(' ').reduce((a, b) => (b.length > a.length ? b : a)), TILE_W - 52, 38, 0.66), fontWeight: 900, lineHeight: 1.08 }}>
          {t.noel.gifts}
        </div>
        <div style={{ fontSize: 46, fontWeight: 900, lineHeight: 1, marginTop: 10 }}>→</div>
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: '0.02em', color: C.snow }}>{t.url}</div>
    </div>
  );
};

const Flakes: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    {Array.from({ length: 70 }, (_, i) => {
      const size = 3 + random(`cs${i}`) * 9;
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: random(`cx${i}`) * 1080,
            top: random(`cy${i}`) * 1920,
            width: size,
            height: size,
            borderRadius: '50%',
            background: C.white,
            opacity: 0.25 + random(`co${i}`) * 0.45,
            filter: size > 9 ? 'blur(2px)' : undefined,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

export const Cover: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang];
  const upper = (s: string) => s.toLocaleUpperCase(t.locale);
  const size = Math.min(fit(upper(t.noel.title), 960, 78, 0.74), fit(upper(t.noel.accent), 920, 78, 0.74));
  const headerH = 56 + 22 + Math.round(size * 1.08) * 2 + 18;
  const gridTop = SAFE_TOP + headerH + 26;
  const tileH = Math.floor((1625 - gridTop - 2 * GAP) / 3);
  const headline: React.CSSProperties = { fontWeight: 900, textTransform: 'uppercase', letterSpacing: '-0.02em', lineHeight: 1.08, fontSize: size, color: C.white };
  return (
    <AbsoluteFill style={{ backgroundColor: C.marine, fontFamily: FONT }}>
      <Img src={staticFile('visuals/skiBanner.webp')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(18px) brightness(0.5) saturate(0.9)', transform: 'scale(1.1)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(120% 60% at 50% 30%, rgba(20,163,242,0.25) 0%, rgba(10,26,47,0.6) 60%, rgba(10,26,47,0.92) 100%)' }} />
      <Flakes />

      {/* En-tête : saison + titre de la campagne */}
      <div style={{ position: 'absolute', top: SAFE_TOP, left: SIDE, right: SIDE }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 56 }}>
          <div
            style={{
              border: `3px solid ${C.glacier}`,
              background: 'rgba(20,163,242,0.28)',
              color: C.white,
              borderRadius: 999,
              padding: '6px 26px',
              fontWeight: 800,
              fontSize: 30,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
            }}
          >
            {t.noel.eyebrow}
          </div>
          <Img src={staticFile('brand/logo-horizontal-sombre.svg')} style={{ width: 250 }} />
        </div>
        <div style={{ marginTop: 22 }}>
          <div style={headline}>{t.noel.title}</div>
          <div style={{ display: 'inline-block', position: 'relative', marginTop: 4 }}>
            <div style={{ position: 'absolute', inset: '-2px -18px', background: C.glacier, borderRadius: 10 }} />
            <div style={{ ...headline, position: 'relative' }}>{t.noel.accent}</div>
          </div>
        </div>
      </div>

      {/* Grille des produits phares + case « idées cadeaux » */}
      <div style={{ position: 'absolute', top: gridTop, left: SIDE, right: SIDE, display: 'grid', gridTemplateColumns: `repeat(${COLS}, ${TILE_W}px)`, gap: GAP }}>
        {PRODUCTS.map((p) => (
          <Tile key={p.slug} p={p} lang={lang} tileH={tileH} />
        ))}
        {PRODUCTS.length < 9 && <CtaTile lang={lang} tileH={tileH} />}
      </div>

      {/* Sous la zone 4:5 (Stories, Reels) : adresse du site */}
      <div style={{ position: 'absolute', top: 1700, left: 0, right: 0, textAlign: 'center', color: C.white, fontWeight: 900, fontSize: 64, letterSpacing: '-0.01em' }}>{t.url}</div>
    </AbsoluteFill>
  );
};
