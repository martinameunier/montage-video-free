/** Dessin de l'effet « Soulignement dessiné ». */
import React from 'react';
import { douce } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps }) => {
    const p = douce(image / (reglages.duree * fps));
    const l = reglages.largeur;
    return (
      <svg width={l} height={40} style={{ overflow: 'visible' }}>
        <path d={`M 0 24 Q ${l * 0.3} 12, ${l * 0.55} 20 T ${l} 14`} fill="none" stroke={reglages.couleur} strokeWidth={reglages.epaisseur} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      </svg>
    );
  },
});
