/** Dessin de l'effet « Cercle dessiné à la main ». */
import React from 'react';
import { douce } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps }) => {
    const p = douce(image / (reglages.duree * fps));
    const { largeur: l, hauteur: h, epaisseur: e } = reglages;
    // Ellipse légèrement irrégulière qui fait un peu plus d'un tour, comme à la main.
    const points = Array.from({ length: 64 }, (_, i) => {
      const a = (i / 63) * Math.PI * 2.15 - Math.PI / 2;
      const r = 1 + Math.sin(i * 0.7) * 0.02;
      return `${l / 2 + Math.cos(a) * (l / 2 - e) * r},${h / 2 + Math.sin(a) * (h / 2 - e) * r}`;
    });
    return (
      <svg width={l} height={h} style={{ overflow: 'visible' }}>
        <polyline points={points.join(' ')} fill="none" stroke={reglages.couleur} strokeWidth={e} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      </svg>
    );
  },
});
