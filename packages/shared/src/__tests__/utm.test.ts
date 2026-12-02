import { campaignVisitSchema } from '../marketing';
import { normalizeUtm, readUtm, UTM_MAX_LENGTH } from '../utm';

describe('liens publicitaires (utm_*)', () => {
  it('normalise les valeurs : minuscules, sans accents ni caractères spéciaux', () => {
    expect(normalizeUtm('FaceBook')).toBe('facebook');
    expect(normalizeUtm('Noël 2026 !')).toBe('noel-2026');
    expect(normalizeUtm('  paid_social / cpc ')).toBe('paid_social-cpc');
    expect(normalizeUtm('<script>alert(1)</script>')).toBe('script-alert-1-script');
    expect(normalizeUtm('x'.repeat(200))).toHaveLength(UTM_MAX_LENGTH);
    expect(normalizeUtm(null)).toBe('');
  });

  it('lit la source, le type et la campagne dans l’adresse ; rien sans utm_source', () => {
    expect(readUtm('?utm_source=Instagram&utm_medium=paid-social&utm_campaign=Noel-2026&fbclid=abc')).toEqual({ source: 'instagram', medium: 'paid-social', campaign: 'noel-2026' });
    expect(readUtm('?utm_source=tiktok')).toEqual({ source: 'tiktok' });
    expect(readUtm('?utm_campaign=noel')).toBeNull();
    expect(readUtm('')).toBeNull();
  });

  it('valide une visite : source obligatoire, page du site seulement', () => {
    expect(campaignVisitSchema.parse({ source: 'Facebook', path: '/de/campagne/noel' })).toEqual({ source: 'facebook', medium: '', campaign: '', path: '/de/campagne/noel' });
    expect(campaignVisitSchema.safeParse({ source: '', path: '/' }).success).toBe(false);
    expect(campaignVisitSchema.safeParse({ source: 'facebook', path: '//ailleurs.example' }).success).toBe(true); // reste un chemin relatif enregistré tel quel
    expect(campaignVisitSchema.safeParse({ source: 'facebook', path: 'https://ailleurs.example' }).success).toBe(false);
  });
});
