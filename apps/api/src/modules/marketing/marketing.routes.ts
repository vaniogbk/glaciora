import { Router } from 'express';
import { campaignVisitSchema } from '@glaciora/shared';
import { asyncHandler } from '../../lib/http';
import { visitLimiter } from '../../middlewares/security';
import { recordCampaignVisit } from './marketing.service';

/**
 * Visites arrivées par une publicité, envoyées par le navigateur à l'ouverture d'une page dont l'adresse porte utm_source.
 * Rien n'est lu ni déposé dans le navigateur ; ni l'adresse IP ni aucun identifiant du visiteur n'est enregistré.
 */
export const marketingRouter = Router();

marketingRouter.post(
  '/visits',
  visitLimiter,
  asyncHandler(async (req, res) => {
    await recordCampaignVisit(campaignVisitSchema.parse(req.body));
    res.status(204).end();
  }),
);
