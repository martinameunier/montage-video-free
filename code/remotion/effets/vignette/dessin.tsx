/** Dessin de l'effet « Vignette ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages }) => (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at center, transparent ${reglages.taille * 100}%, ${reglages.couleur} 100%)`,
        opacity: reglages.force,
      }}
    />
  ),
});
