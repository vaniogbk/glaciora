'use client';

import { useState } from 'react';
import { HEARD_FROM_ADMIN_LABELS, type HeardFrom } from '@glaciora/shared/marketing';
import { formatPrice } from '@glaciora/shared/money';
import { normalizeUtm } from '@glaciora/shared/utm';
import { useAdminData } from '@/components/admin/useAdminData';
import { PanelSkeleton } from '@/components/ui/Skeleton';
import { CAMPAIGN_SLUGS } from '@/lib/campaigns';
import { SITE_URL } from '@/lib/site';

interface Report {
  days: number;
  since: string;
  totalVisits: number;
  campaigns: { source: string; medium: string; campaign: string; visits: number }[];
  pages: { path: string; visits: number }[];
  orders: { heardFrom: HeardFrom | null; orders: number; revenueCents: number }[];
  totalOrders: number;
}

const PERIODS = [7, 30, 90, 365];
const SOURCES = ['facebook', 'instagram', 'tiktok', 'google'];
/** Pages proposées comme destination d'une publicité : les campagnes, l'accueil et le catalogue. */
const DESTINATIONS = [...CAMPAIGN_SLUGS.map((slug) => ({ path: `/campagne/${slug}`, label: `Campagne « ${slug} »` })), { path: '/', label: 'Accueil' }, { path: '/catalogue', label: 'Catalogue' }];

/**
 * Lien à coller dans une publicité. Sans préfixe de langue : chaque visiteur est envoyé vers la version de sa langue
 * (les paramètres utm_* suivent), et la visite est comptée sur la page finale.
 */
function adLink(path: string, source: string, medium: string, campaign: string) {
  const params = new URLSearchParams({ utm_source: normalizeUtm(source), utm_medium: normalizeUtm(medium) });
  if (normalizeUtm(campaign)) params.set('utm_campaign', normalizeUtm(campaign));
  return `${SITE_URL}${path}?${params.toString()}`;
}

const dash = (value: string) => value || '—';

export default function AdminAdsPage() {
  const [days, setDays] = useState(30);
  const { data, error, loading } = useAdminData<{ report: Report }>(`/api/admin/marketing?days=${days}`);
  const report = data?.report;
  const [destination, setDestination] = useState(DESTINATIONS[0]!.path);
  const [source, setSource] = useState('facebook');
  const [campaign, setCampaign] = useState('noel-2026');
  const [copied, setCopied] = useState('');
  const link = adLink(destination, source, 'paid-social', campaign);
  const answered = report ? report.orders.filter((o) => o.heardFrom).reduce((sum, o) => sum + o.orders, 0) : 0;

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied('Lien copié.');
    } catch {
      setCopied('Copie impossible : sélectionnez le lien et copiez-le à la main.');
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl">Publicités</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted">
          Sans cookie ni bandeau de consentement : les visites arrivées par un lien publicitaire (paramètres utm_*) sont comptées de façon anonyme, et chaque commande peut indiquer
          « Comment nous avez-vous connus ? » (réponse facultative). Les coûts et les clics restent dans le gestionnaire de publicités de chaque réseau.
        </p>
      </div>

      <section className="card p-5" aria-labelledby="lien-pub">
        <h2 id="lien-pub" className="text-lg">
          Lien à mettre dans une publicité
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="min-w-0">
            <label htmlFor="pub-page" className="field-label">
              Page d’arrivée
            </label>
            <select id="pub-page" className="field-input w-full" value={destination} onChange={(e) => setDestination(e.target.value)}>
              {DESTINATIONS.map((d) => (
                <option key={d.path} value={d.path}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-0">
            <label htmlFor="pub-source" className="field-label">
              Réseau
            </label>
            <select id="pub-source" className="field-input w-full" value={source} onChange={(e) => setSource(e.target.value)}>
              {SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-0">
            <label htmlFor="pub-campagne" className="field-label">
              Nom de la campagne
            </label>
            <input id="pub-campagne" className="field-input w-full" value={campaign} maxLength={60} onChange={(e) => setCampaign(e.target.value)} />
          </div>
        </div>
        <p className="mt-4 break-all rounded-md bg-snow p-3 font-mono text-sm" data-testid="ad-link">
          {link}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" className="btn-primary" onClick={copy}>
            Copier le lien
          </button>
          <p aria-live="polite" className="text-sm font-semibold text-deep">
            {copied}
          </p>
        </div>
        <p className="mt-3 text-xs text-muted">Sans langue dans l’adresse : chaque visiteur arrive sur la version de sa langue, avec le même comptage.</p>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="periode" className="text-sm font-semibold">
          Période
        </label>
        <select id="periode" className="field-input w-full sm:w-auto" value={days} onChange={(e) => setDays(Number(e.target.value))}>
          {PERIODS.map((p) => (
            <option key={p} value={p}>
              {p} derniers jours
            </option>
          ))}
        </select>
        {report && <p className="text-sm text-muted">depuis le {new Date(`${report.since}T12:00:00Z`).toLocaleDateString('fr-FR')}</p>}
      </div>

      {error && (
        <p role="alert" className="text-sm font-semibold text-danger">
          {error}
        </p>
      )}
      {loading && !report && <PanelSkeleton />}

      {report && (
        <>
          <section className="card overflow-x-auto" aria-labelledby="visites-pubs">
            <h2 id="visites-pubs" className="p-4 pb-0 text-lg">
              Visites venues des publicités : {report.totalVisits}
            </h2>
            <table className="table-stack lg:min-w-[600px]">
              <thead className="border-b border-line text-muted">
                <tr>
                  <th scope="col" className="p-3">
                    Réseau (utm_source)
                  </th>
                  <th scope="col">Type (utm_medium)</th>
                  <th scope="col">Campagne (utm_campaign)</th>
                  <th scope="col" className="p-3 text-right">
                    Visites
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {report.campaigns.map((c) => (
                  <tr key={`${c.source}|${c.medium}|${c.campaign}`}>
                    <td className="p-3 font-semibold">{c.source}</td>
                    <td data-label="Type">{dash(c.medium)}</td>
                    <td data-label="Campagne">{dash(c.campaign)}</td>
                    <td data-label="Visites" className="p-3 text-right">
                      {c.visits}
                    </td>
                  </tr>
                ))}
                {report.campaigns.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-4 text-muted">
                      Aucune visite venue d’une publicité sur cette période.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>

          {report.pages.length > 0 && (
            <section className="card overflow-x-auto" aria-labelledby="pages-arrivee">
              <h2 id="pages-arrivee" className="p-4 pb-0 text-lg">
                Pages d’arrivée
              </h2>
              <table className="table-stack lg:min-w-[480px]">
                <thead className="border-b border-line text-muted">
                  <tr>
                    <th scope="col" className="p-3">
                      Page (avec sa langue)
                    </th>
                    <th scope="col" className="p-3 text-right">
                      Visites
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {report.pages.map((p) => (
                    <tr key={p.path}>
                      <td className="p-3 font-mono text-sm">{p.path}</td>
                      <td data-label="Visites" className="p-3 text-right">
                        {p.visits}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          <section className="card overflow-x-auto" aria-labelledby="commandes-source">
            <h2 id="commandes-source" className="p-4 pb-0 text-lg">
              Commandes confirmées : {report.totalOrders}
            </h2>
            <p className="px-4 pt-1 text-sm text-muted">
              Selon la réponse « Comment nous avez-vous connus ? » ({answered} réponse{answered > 1 ? 's' : ''} sur {report.totalOrders}). Paiement reçu ou justificatif accepté ; ni
              commandes annulées, ni cartes en attente.
            </p>
            <table className="table-stack lg:min-w-[480px]">
              <thead className="border-b border-line text-muted">
                <tr>
                  <th scope="col" className="p-3">
                    Connu par
                  </th>
                  <th scope="col">Commandes</th>
                  <th scope="col" className="p-3 text-right">
                    Montant total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {report.orders.map((o) => (
                  <tr key={o.heardFrom ?? 'aucune'}>
                    <td className="p-3 font-semibold">{o.heardFrom ? HEARD_FROM_ADMIN_LABELS[o.heardFrom] : 'Non précisé'}</td>
                    <td data-label="Commandes">{o.orders}</td>
                    <td data-label="Montant" className="p-3 text-right">
                      {formatPrice(o.revenueCents)}
                    </td>
                  </tr>
                ))}
                {report.orders.length === 0 && (
                  <tr>
                    <td colSpan={3} className="p-4 text-muted">
                      Aucune commande confirmée sur cette période.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>
        </>
      )}
    </div>
  );
}
