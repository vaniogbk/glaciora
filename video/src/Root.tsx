import React from 'react';
import { Composition, Still } from 'remotion';
import { Ad, DURATION } from './Ad';
import { Cover } from './Cover';
import { LANGS, TRACK } from './i18n';

// Une composition par langue : Glaciora-fr, Glaciora-de, Glaciora-en… (vertical 1080 × 1920, 30 i/s, sans son).
// Couverture-<langue> : miniature des publicités (produits phares du site), image fixe 1080 × 1920 (npm run covers).
// Variante Glaciora-<langue>-sans-paiement : 3e argument « suivi de commande » au lieu du paiement (avant l'ouverture de la carte).
export const Root: React.FC = () => (
  <>
    {LANGS.map((lang) => (
      <Composition key={lang} id={`Glaciora-${lang}`} component={Ad} durationInFrames={DURATION} fps={30} width={1080} height={1920} defaultProps={{ lang }} />
    ))}
    {LANGS.filter((lang) => TRACK[lang]).map((lang) => (
      <Composition
        key={`${lang}-sans-paiement`}
        id={`Glaciora-${lang}-sans-paiement`}
        component={Ad}
        durationInFrames={DURATION}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ lang, noPayment: true }}
      />
    ))}
    {LANGS.map((lang) => (
      <Still key={`cover-${lang}`} id={`Couverture-${lang}`} component={Cover} width={1080} height={1920} defaultProps={{ lang }} />
    ))}
  </>
);
