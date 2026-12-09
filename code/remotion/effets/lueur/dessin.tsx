/** Dessin de l'effet « Lueur ». */
import React from 'react';
import { definirFiltre } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirFiltre<Reglages<typeof fiche>>({
  genre: 'filtre',
  Enveloppe: ({ reglages, image, fps, children }) => {
    const respiration = 1 + Math.sin((image / fps) * Math.PI * 2) * 0.5 * reglages.pulsation;
    const r = reglages.rayon * respiration;
    // Deux halos superposés : un serré et lumineux, un large et diffus.
    return <div style={{ filter: `drop-shadow(0 0 ${r / 3}px ${reglages.couleur}) drop-shadow(0 0 ${r}px ${reglages.couleur})` }}>{children}</div>;
  },
});
