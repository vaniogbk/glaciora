/**
 * Paramètres utm_* des liens publicitaires, sans dépendance : ce module est chargé par toutes les pages du site
 * (comptage des visites venues des publicités), il doit rester minuscule.
 */

export const UTM_MAX_LENGTH = 60;

/**
 * Valeur utm_* telle qu'enregistrée : minuscules, lettres, chiffres, « . », « _ » et « - » seulement, 60 caractères au plus.
 * « Facebook », « facebook » et « FaceBook » comptent ensemble ; un texte libre ne peut rien injecter dans l'admin.
 */
export function normalizeUtm(value: string | null | undefined): string {
  return (value ?? '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^[-.]+|[-.]+$/g, '')
    .slice(0, UTM_MAX_LENGTH);
}

/** Paramètres utm_* lus dans l'adresse de la page : null sans utm_source (la visite n'est alors pas comptée). */
export function readUtm(search: string): { source: string; medium?: string; campaign?: string } | null {
  const params = new URLSearchParams(search);
  const source = normalizeUtm(params.get('utm_source'));
  if (!source) return null;
  const medium = normalizeUtm(params.get('utm_medium'));
  const campaign = normalizeUtm(params.get('utm_campaign'));
  return { source, ...(medium && { medium }), ...(campaign && { campaign }) };
}
