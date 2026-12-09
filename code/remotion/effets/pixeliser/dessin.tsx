/** Dessin de l'effet « Pixeliser ». */
import React from 'react';
import { definirFiltre } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirFiltre<Reglages<typeof fiche>>({
  genre: 'filtre',
  Enveloppe: ({ reglages, idElement, children }) => {
    const id = `pixels-${idElement}`;
    const t = reglages.taille;
    // Échantillon un peu large (pas 1 point) : sinon il disparaît quand l'image est calculée en réduction.
    const e = Math.max(4, Math.round(t / 3));
    return (
      <div style={{ filter: `url(#${id})` }}>
        <svg width={0} height={0} style={{ position: 'absolute' }}>
          {/* Méthode classique : on échantillonne un point par case puis on l'étale sur toute la case. */}
          <filter id={id} x="0" y="0" width="100%" height="100%">
            <feFlood x={(t - e) / 2} y={(t - e) / 2} height={e} width={e} />
            <feComposite width={t} height={t} />
            <feTile result="grille" />
            <feComposite in="SourceGraphic" in2="grille" operator="in" />
            <feMorphology operator="dilate" radius={(t - e) / 2 + 0.5} />
          </filter>
        </svg>
        {children}
      </div>
    );
  },
});
