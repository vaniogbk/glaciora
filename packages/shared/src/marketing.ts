import { z } from 'zod';
import { normalizeUtm } from './utm';

/**
 * Suivi des publicités SANS cookie ni stockage dans le navigateur (la politique de confidentialité promet qu'aucun cookie
 * de mesure ou publicitaire n'est déposé, donc aucun bandeau de consentement) :
 *  1. visites arrivées par un lien publicitaire (paramètres utm_* de l'adresse) comptées de façon anonyme, par jour,
 *     sans identifiant, adresse IP ni cookie ;
 *  2. question facultative « Comment nous avez-vous connus ? » à la commande, enregistrée avec la commande.
 */

export const HEARD_FROM = ['FACEBOOK', 'INSTAGRAM', 'TIKTOK', 'GOOGLE', 'RECOMMENDATION', 'RETURNING', 'OTHER'] as const;
export type HeardFrom = (typeof HEARD_FROM)[number];

/** Libellés de l'administration (en français). */
export const HEARD_FROM_ADMIN_LABELS: Record<HeardFrom, string> = {
  FACEBOOK: 'Facebook',
  INSTAGRAM: 'Instagram',
  TIKTOK: 'TikTok',
  GOOGLE: 'Google',
  RECOMMENDATION: 'Recommandation d’un proche',
  RETURNING: 'Déjà client',
  OTHER: 'Autre',
};

const utmField = z
  .string()
  .max(500)
  .optional()
  .transform((v) => normalizeUtm(v));

/** Visite arrivée par une publicité (POST /api/marketing/visits). Seule la source est obligatoire. */
export const campaignVisitSchema = z.object({
  source: z
    .string()
    .max(500)
    .transform((v) => normalizeUtm(v))
    .pipe(z.string().min(1, 'Source manquante')),
  medium: utmField,
  campaign: utmField,
  /** Page d'arrivée, sans paramètres (ex. « /de/campagne/noel »). */
  path: z
    .string()
    .max(200)
    .regex(/^\/[A-Za-z0-9/_.-]*$/, 'Page invalide'),
});
export type CampaignVisitInput = z.infer<typeof campaignVisitSchema>;
