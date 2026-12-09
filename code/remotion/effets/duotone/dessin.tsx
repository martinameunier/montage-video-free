/** Dessin de l'effet « Duotone ». */
import React from 'react';
import { matriceDuotone } from '../outils.ts';
import { definirFiltre } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirFiltre<Reglages<typeof fiche>>({
  genre: 'filtre',
  Enveloppe: ({ reglages, idElement, children }) => {
    const id = `duotone-${idElement}`;
    return (
      <div style={{ filter: `url(#${id})` }}>
        <svg width={0} height={0} style={{ position: 'absolute' }}>
          <filter id={id} colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values={matriceDuotone(reglages.sombre, reglages.clair)} />
          </filter>
        </svg>
        {children}
      </div>
    );
  },
});
