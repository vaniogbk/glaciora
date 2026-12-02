import { CAMPAIGNS, CAMPAIGN_SLUGS, isCampaignLive, isCampaignSlug, liveCampaigns } from '@/lib/campaigns';
import { LOCALES } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';

describe('pages de campagne', () => {
  const noel = CAMPAIGNS.noel;

  it('Noël : ouverte du 1er au 24 décembre inclus, heure de Varsovie', () => {
    expect(isCampaignLive(noel, new Date('2026-11-30T22:59:59Z'))).toBe(false); // 30 novembre, 23 h 59 à Varsovie
    expect(isCampaignLive(noel, new Date('2026-11-30T23:00:00Z'))).toBe(true); // 1er décembre, minuit à Varsovie
    expect(isCampaignLive(noel, new Date('2026-12-24T22:59:59Z'))).toBe(true); // 24 décembre, 23 h 59
    expect(isCampaignLive(noel, new Date('2026-12-24T23:00:00Z'))).toBe(false); // 25 décembre : redirection vers le catalogue
  });

  it('plan du site : seulement les campagnes en cours', () => {
    expect(liveCampaigns(new Date('2026-12-10T12:00:00Z')).map((c) => c.slug)).toEqual(['noel']);
    expect(liveCampaigns(new Date('2027-01-10T12:00:00Z'))).toEqual([]);
  });

  it('refuse une adresse de campagne inconnue', () => {
    expect(isCampaignSlug('noel')).toBe(true);
    expect(isCampaignSlug('black-friday')).toBe(false);
  });

  it('chaque section filtre le vrai catalogue (prix entiers en euros ou sport connu)', () => {
    for (const slug of CAMPAIGN_SLUGS) {
      for (const section of CAMPAIGNS[slug].sections) {
        const { minPrice, maxPrice, sport } = section.filters;
        for (const price of [minPrice, maxPrice]) if (price !== undefined) expect(price).toMatch(/^\d+$/);
        if (sport !== undefined) expect(['SKI', 'HOCKEY']).toContain(sport);
        expect(section.href.startsWith('/catalogue')).toBe(true);
      }
    }
  });

  it.each(LOCALES)('%s : textes de chaque campagne et de chaque section', async (locale) => {
    const m = await getMessages(locale);
    for (const slug of CAMPAIGN_SLUGS) {
      const t = m.campaigns[slug];
      expect(t.title.trim()).not.toBe('');
      for (const section of CAMPAIGNS[slug].sections) expect(t.sections[section.key].title.trim()).not.toBe('');
    }
  });
});
