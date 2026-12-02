import type { HomeImageKey } from '@/components/home/HomeVisual';

/**
 * Pages de campagne publicitaire (/campagne/<slug>) : la cible des publicités Facebook, Instagram, TikTok…
 * Les produits viennent du catalogue réel, par les mêmes filtres que /catalogue (prix en euros, sport) : rien n'est
 * choisi ni chiffré à la main. Aucune remise ici : une remise passe uniquement par PROMOTIONS (shared/promotions.ts),
 * appliquée par l'API, et s'affiche alors dans le bandeau du haut comme sur le reste du site.
 * Hors de ses dates, la page redirige vers le catalogue (une publicité encore en ligne ne mène jamais à une erreur).
 */
export const CAMPAIGN_SLUGS = ['noel'] as const;
export type CampaignSlug = (typeof CAMPAIGN_SLUGS)[number];

/** Bornes de prix incluses (l'API filtre avec >= et <=) : « jusqu'à 50 € », « de 50 à 150 € ». */
export type CampaignSectionKey = 'under50' | 'from50to150' | 'ski' | 'hockey';

export interface CampaignSection {
  key: CampaignSectionKey;
  /** Filtres de GET /api/catalogue/products (mêmes noms que l'adresse du catalogue). */
  filters: Record<string, string>;
  /** Liste complète correspondante, sur le catalogue. */
  href: string;
}

export interface Campaign {
  slug: CampaignSlug;
  /** Début et fin (exclue), heure de Varsovie, comme les promotions. */
  startsAt: string;
  endsAt: string;
  visual: HomeImageKey;
  visualPosition?: string;
  sections: readonly CampaignSection[];
}

export const CAMPAIGNS: Record<CampaignSlug, Campaign> = {
  noel: {
    slug: 'noel',
    startsAt: '2026-12-01T00:00:00+01:00',
    endsAt: '2026-12-25T00:00:00+01:00',
    visual: 'collectionSki', // panorama alpin enneigé et sapins
    visualPosition: 'center',
    sections: [
      { key: 'under50', filters: { maxPrice: '50', sort: 'price_asc' }, href: '/catalogue?maxPrice=50&sort=price_asc' },
      { key: 'from50to150', filters: { minPrice: '50', maxPrice: '150', sort: 'price_asc' }, href: '/catalogue?minPrice=50&maxPrice=150&sort=price_asc' },
      { key: 'ski', filters: { sport: 'SKI' }, href: '/catalogue?sport=SKI' },
      { key: 'hockey', filters: { sport: 'HOCKEY' }, href: '/catalogue?sport=HOCKEY' },
    ],
  },
};

/** Produits montrés par section (une rangée de 4 sur ordinateur, 2 × 2 sur téléphone). */
export const CAMPAIGN_SECTION_SIZE = 4;

export const isCampaignSlug = (slug: string): slug is CampaignSlug => (CAMPAIGN_SLUGS as readonly string[]).includes(slug);

export function isCampaignLive(campaign: Campaign, now: Date = new Date()): boolean {
  const t = now.getTime();
  return t >= Date.parse(campaign.startsAt) && t < Date.parse(campaign.endsAt);
}

/** Campagnes en cours (plan du site). */
export function liveCampaigns(now: Date = new Date()): Campaign[] {
  return CAMPAIGN_SLUGS.map((slug) => CAMPAIGNS[slug]).filter((c) => isCampaignLive(c, now));
}
