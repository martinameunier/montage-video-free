/** Dessin de l'effet « Flash ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, dureeImages }) => {
    const p = image / Math.max(1, dureeImages);
    const opacite = reglages.intensite * (p < 0.15 ? p / 0.15 : Math.pow(1 - (p - 0.15) / 0.85, 2));
    return <AbsoluteFill style={{ background: reglages.couleur, opacity: Math.max(0, opacite) }} />;
  },
});
