/** Dessin de l'effet « Transition : flash blanc ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, dureeImages }) => {
    const p = image / Math.max(1, dureeImages);
    // Montée très rapide, redescente plus lente.
    const opacite = p < 0.45 ? Math.pow(p / 0.45, 3) : p < 0.55 ? 1 : Math.pow((1 - p) / 0.45, 0.7);
    return <AbsoluteFill style={{ background: reglages.couleur, opacity: opacite }} />;
  },
});
