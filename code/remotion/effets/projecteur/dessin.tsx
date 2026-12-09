/** Dessin de l'effet « Projecteur ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { ralentir } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps }) => {
    const p = reglages.arrivee > 0 ? ralentir(image / (reglages.arrivee * fps)) : 1;
    const r = reglages.rayon + (1 - p) * 1400;
    return (
      <AbsoluteFill
        style={{ background: `radial-gradient(circle at ${reglages.x}% ${reglages.y}%, transparent ${r}px, rgba(0,0,0,${reglages.obscurite}) ${r + 60}px)` }}
      />
    );
  },
});
