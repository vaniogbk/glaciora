import request from 'supertest';
import type { HeardFrom, OrderStatus } from '@prisma/client';
import { app, CSRF, createUser, loginAgent, proofOf, resetDb, seedCatalogue } from './helpers';
import { prisma } from '../src/lib/prisma';
import { shutdownProofReader } from '../src/modules/checkout/proof-check';
import { marketingReport, warsawDay } from '../src/modules/marketing/marketing.service';

afterAll(async () => {
  await shutdownProofReader();
  await prisma.$disconnect();
});
beforeEach(resetDb);

const ORIGIN = { origin: 'http://localhost:3000' };
const visit = (body: Record<string, unknown>) => request(app).post('/api/marketing/visits').set(CSRF).set(ORIGIN).send(body);

describe('visites venues des publicités (sans cookie)', () => {
  it('compte les visites par jour, publicité et page, avec des valeurs normalisées', async () => {
    const first = await visit({ source: 'FaceBook', medium: 'Paid Social', campaign: 'Noël 2026', path: '/de/campagne/noel' });
    expect(first.status).toBe(204);
    // Aucun cookie déposé : la politique de confidentialité promet qu'il n'y a aucun cookie de mesure.
    expect(first.headers['set-cookie']).toBeUndefined();
    expect((await visit({ source: 'facebook', medium: 'paid-social', campaign: 'noel-2026', path: '/de/campagne/noel' })).status).toBe(204);
    expect((await visit({ source: 'instagram', path: '/campagne/noel' })).status).toBe(204);

    const rows = await prisma.campaignVisit.findMany({ orderBy: { source: 'asc' } });
    expect(rows).toEqual([
      { day: warsawDay(), source: 'facebook', medium: 'paid-social', campaign: 'noel-2026', path: '/de/campagne/noel', count: 2 },
      { day: warsawDay(), source: 'instagram', medium: '', campaign: '', path: '/campagne/noel', count: 1 },
    ]);
  });

  it('refuse une visite sans source, avec une page invalide ou sans en-tête anti-CSRF', async () => {
    expect((await visit({ source: '', path: '/' })).status).toBe(400);
    expect((await visit({ source: '***', path: '/' })).status).toBe(400); // rien ne reste après normalisation
    expect((await visit({ source: 'facebook', path: 'https://ailleurs.example/' })).status).toBe(400);
    expect((await visit({ source: 'facebook', path: '/<script>' })).status).toBe(400);
    expect((await request(app).post('/api/marketing/visits').set(ORIGIN).send({ source: 'facebook', path: '/' })).status).toBe(403);
    expect(await prisma.campaignVisit.count()).toBe(0);
  });

  it('jour calendaire de Varsovie (la boutique), pas celui de UTC', () => {
    expect(warsawDay(new Date('2026-12-01T23:30:00Z')).toISOString()).toBe('2026-12-02T00:00:00.000Z'); // 0 h 30 à Varsovie
    expect(warsawDay(new Date('2026-12-01T22:30:00Z')).toISOString()).toBe('2026-12-01T00:00:00.000Z'); // 23 h 30 à Varsovie
  });
});

describe('« Comment nous avez-vous connus ? » à la commande', () => {
  const address = { firstName: 'Léa', lastName: 'Martin', line1: '1 rue des Alpes', postalCode: '74400', city: 'Chamonix', countryCode: 'FR', phone: '+33 6 00 00 00 00' };

  async function placeOrder(extra: Record<string, unknown>) {
    const seeded = await seedCatalogue(2);
    const agent = request.agent(app);
    await agent.post('/api/cart/items').set(CSRF).send({ variantId: seeded.variant.id, quantity: 1 });
    const details = await agent.post('/api/checkout/payment-details').set(CSRF).send({ countryCode: 'FR', shippingRateId: seeded.rate.id });
    const data = { email: 'lea@glaciora.test', shippingAddress: address, shippingRateId: seeded.rate.id, paymentMethod: 'BANK_TRANSFER', acceptTerms: true, ...extra };
    return agent
      .post('/api/checkout/orders')
      .set(CSRF)
      .field('data', JSON.stringify(data))
      .attach('proof', proofOf(details), { filename: 'virement.pdf', contentType: 'application/pdf' });
  }

  it('enregistre la réponse avec la commande', async () => {
    const res = await placeOrder({ heardFrom: 'INSTAGRAM' });
    expect(res.status).toBe(201);
    expect((await prisma.order.findUniqueOrThrow({ where: { reference: res.body.order.reference } })).heardFrom).toBe('INSTAGRAM');
  });

  it('reste facultative et refuse une réponse inconnue', async () => {
    const without = await placeOrder({});
    expect(without.status).toBe(201);
    expect((await prisma.order.findUniqueOrThrow({ where: { reference: without.body.order.reference } })).heardFrom).toBeNull();
    await resetDb();
    expect((await placeOrder({ heardFrom: 'PUBLICITE_TELE' })).status).toBe(400);
  });
});

describe('tableau « Publicités » de l’admin', () => {
  let n = 0;
  async function order(status: OrderStatus, heardFrom: HeardFrom | null, totalCents: number, createdAt = new Date()) {
    n += 1;
    return prisma.order.create({
      data: {
        reference: `GLA-261202-T${String(n).padStart(4, '0')}`,
        email: 'client@glaciora.test',
        status,
        heardFrom,
        createdAt,
        shipFirstName: 'Léa',
        shipLastName: 'Martin',
        shipLine1: '1 rue des Alpes',
        shipPostalCode: '74400',
        shipCity: 'Chamonix',
        shipCountryCode: 'FR',
        shipPhone: '+33600000000',
        subtotalCents: totalCents,
        shippingCents: 0,
        totalCents,
        shippingRateName: 'Standard',
      },
    });
  }

  it('est réservé aux administrateurs', async () => {
    expect((await request(app).get('/api/admin/marketing')).status).toBe(401);
    const client = await createUser('CLIENT');
    expect((await (await loginAgent(client.email, client.password)).get('/api/admin/marketing')).status).toBe(403);
  });

  it('additionne les visites de la période et les commandes confirmées par réponse', async () => {
    const now = new Date('2026-12-10T12:00:00Z');
    const old = new Date('2026-10-01T12:00:00Z');
    await prisma.campaignVisit.createMany({
      data: [
        { day: warsawDay(now), source: 'facebook', medium: 'paid-social', campaign: 'noel-2026', path: '/campagne/noel', count: 7 },
        { day: warsawDay(now), source: 'facebook', medium: 'paid-social', campaign: 'noel-2026', path: '/de/campagne/noel', count: 3 },
        { day: warsawDay(now), source: 'tiktok', medium: '', campaign: '', path: '/', count: 4 },
        { day: warsawDay(old), source: 'facebook', medium: 'paid-social', campaign: 'noel-2026', path: '/campagne/noel', count: 100 },
      ],
    });
    await order('PREPARING', 'FACEBOOK', 10000, now);
    await order('DELIVERED', 'FACEBOOK', 5000, now);
    await order('SHIPPED', null, 2000, now);
    await order('CANCELLED', 'FACEBOOK', 99999, now); // annulée : jamais comptée
    await order('PENDING_PAYMENT_VERIFICATION', 'TIKTOK', 7000, now); // carte en attente : pas encore comptée
    await order('PREPARING', 'GOOGLE', 3000, old); // hors période

    const report = await marketingReport(30, now);
    expect(report.totalVisits).toBe(14);
    expect(report.campaigns).toEqual([
      { source: 'facebook', medium: 'paid-social', campaign: 'noel-2026', visits: 10 },
      { source: 'tiktok', medium: '', campaign: '', visits: 4 },
    ]);
    expect(report.pages[0]).toEqual({ path: '/campagne/noel', visits: 7 });
    expect(report.orders).toEqual([
      { heardFrom: 'FACEBOOK', orders: 2, revenueCents: 15000 },
      { heardFrom: null, orders: 1, revenueCents: 2000 },
    ]);
    expect(report.totalOrders).toBe(3);

    const admin = await createUser('ADMIN');
    const res = await (await loginAgent(admin.email, admin.password)).get('/api/admin/marketing?days=7');
    expect(res.status).toBe(200);
    expect(res.body.report.days).toBe(7);
  });
});
