import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../lib/http';
import { marketingReport } from '../marketing/marketing.service';

/** Tableau « Publicités » : visites venues des publicités et réponses « Comment nous avez-vous connus ? ». */
export const adminMarketingRouter = Router();

const query = z.object({ days: z.coerce.number().int().min(1).max(365).default(30) });

adminMarketingRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const { days } = query.parse(req.query);
    res.json({ report: await marketingReport(days) });
  }),
);
