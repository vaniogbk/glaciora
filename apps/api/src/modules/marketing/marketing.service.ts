import { HEARD_FROM, type CampaignVisitInput, type HeardFrom } from '@glaciora/shared';
import { OrderStatus } from '@prisma/client';
import { prisma } from '../../lib/prisma';

const WARSAW_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit' });

/** Jour calendaire à Varsovie (la boutique), en date UTC à minuit pour la colonne DATE. */
export function warsawDay(at: Date = new Date()): Date {
  return new Date(`${WARSAW_DAY.format(at)}T00:00:00.000Z`);
}

/** Une visite de plus pour ce jour, cette publicité et cette page d'arrivée (aucune donnée sur le visiteur). */
export async function recordCampaignVisit(input: CampaignVisitInput, at: Date = new Date()): Promise<void> {
  const key = { day: warsawDay(at), source: input.source, medium: input.medium, campaign: input.campaign, path: input.path };
  await prisma.campaignVisit.upsert({
    where: { day_source_medium_campaign_path: key },
    create: { ...key, count: 1 },
    update: { count: { increment: 1 } },
  });
}

/** Commandes retenues dans les chiffres : paiement reçu ou justificatif accepté (ni carte en attente, ni annulée). */
const CONFIRMED: OrderStatus[] = [OrderStatus.PAID, OrderStatus.PREPARING, OrderStatus.SHIPPED, OrderStatus.DELIVERED];

export interface MarketingReport {
  days: number;
  since: string;
  totalVisits: number;
  campaigns: { source: string; medium: string; campaign: string; visits: number }[];
  pages: { path: string; visits: number }[];
  orders: { heardFrom: HeardFrom | null; orders: number; revenueCents: number }[];
  totalOrders: number;
}

/** Tableau « Publicités » de l'admin : visites venues des publicités et commandes selon la réponse « connus par ». */
export async function marketingReport(days: number, now: Date = new Date()): Promise<MarketingReport> {
  const since = warsawDay(new Date(now.getTime() - (days - 1) * 24 * 60 * 60 * 1000));
  const [campaigns, pages, orders] = await Promise.all([
    prisma.campaignVisit.groupBy({ by: ['source', 'medium', 'campaign'], where: { day: { gte: since } }, _sum: { count: true } }),
    prisma.campaignVisit.groupBy({ by: ['path'], where: { day: { gte: since } }, _sum: { count: true } }),
    // Commandes passées depuis le même jour (minuit à Varsovie ≈ minuit UTC à une ou deux heures près).
    prisma.order.groupBy({ by: ['heardFrom'], where: { createdAt: { gte: since }, status: { in: CONFIRMED } }, _count: { _all: true }, _sum: { totalCents: true } }),
  ]);
  const byVisits = <T extends { visits: number }>(a: T, b: T) => b.visits - a.visits;
  const rank = (h: HeardFrom | null) => (h ? HEARD_FROM.indexOf(h) : HEARD_FROM.length);
  return {
    days,
    since: since.toISOString().slice(0, 10),
    totalVisits: campaigns.reduce((sum, c) => sum + (c._sum.count ?? 0), 0),
    campaigns: campaigns.map((c) => ({ source: c.source, medium: c.medium, campaign: c.campaign, visits: c._sum.count ?? 0 })).sort(byVisits),
    pages: pages.map((p) => ({ path: p.path, visits: p._sum.count ?? 0 })).sort(byVisits).slice(0, 20),
    orders: orders.map((o) => ({ heardFrom: o.heardFrom, orders: o._count._all, revenueCents: o._sum.totalCents ?? 0 })).sort((a, b) => rank(a.heardFrom) - rank(b.heardFrom)),
    totalOrders: orders.reduce((sum, o) => sum + o._count._all, 0),
  };
}
