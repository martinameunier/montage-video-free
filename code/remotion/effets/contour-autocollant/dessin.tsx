/** Dessin de l'effet « Contour autocollant ». */
import React from 'react';
import { definirFiltre } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirFiltre<Reglages<typeof fiche>>({
  genre: 'filtre',
  Enveloppe: ({ reglages, children }) => {
    const e = reglages.epaisseur;
    const c = reglages.couleur;
    // Huit ombres nettes décalées autour de l'image forment un contour régulier.
    const ombres = [[e, 0], [-e, 0], [0, e], [0, -e], [e * 0.7, e * 0.7], [-e * 0.7, e * 0.7], [e * 0.7, -e * 0.7], [-e * 0.7, -e * 0.7]]
      .map(([x, y]) => `drop-shadow(${x}px ${y}px 0 ${c})`)
      .join(' ');
    return <div style={{ filter: ombres }}>{children}</div>;
  },
});
