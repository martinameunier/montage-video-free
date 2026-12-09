/** Dessin de l'effet « Teinte ». */
import React from 'react';
import { matriceTeinte } from '../outils.ts';
import { definirFiltre } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirFiltre<Reglages<typeof fiche>>({
  genre: 'filtre',
  Enveloppe: ({ reglages, idElement, children }) => {
    const id = `teinte-${idElement}`;
    return (
      <div style={{ filter: `url(#${id})` }}>
        <svg width={0} height={0} style={{ position: 'absolute' }}>
          <filter id={id} colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values={matriceTeinte(reglages.couleur, reglages.force)} />
          </filter>
        </svg>
        {children}
      </div>
    );
  },
});
