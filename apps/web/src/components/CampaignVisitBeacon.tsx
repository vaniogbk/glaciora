'use client';

import { useEffect } from 'react';
import { readUtm } from '@glaciora/shared/utm';

/**
 * Visite arrivée par une publicité (adresse avec utm_source) : un seul envoi à l'ouverture de la page, compté de façon
 * anonyme par l'API. Rien n'est lu ni déposé dans le navigateur, et aucun cookie n'accompagne l'envoi
 * (credentials: 'omit') : la politique de confidentialité reste « aucun cookie de mesure ».
 */
export function CampaignVisitBeacon() {
  useEffect(() => {
    const utm = readUtm(window.location.search);
    if (!utm) return;
    fetch('/api/marketing/visits', {
      method: 'POST',
      keepalive: true,
      credentials: 'omit',
      headers: { 'content-type': 'application/json', 'x-glaciora-csrf': '1' },
      body: JSON.stringify({ ...utm, path: window.location.pathname }),
    }).catch(() => undefined);
  }, []);
  return null;
}
