/** Dessin de l'effet « Écran cathodique ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image }) => {
    const variation = 1 - reglages.scintillement * (0.5 + 0.5 * Math.sin(image * 2.3));
    const e = reglages.espacement;
    return (
      <AbsoluteFill
        style={{
          opacity: reglages.intensite * variation,
          background: `repeating-linear-gradient(0deg, rgba(0,0,0,0.85) 0px, rgba(0,0,0,0.85) ${e / 2}px, transparent ${e / 2}px, transparent ${e}px)`,
          boxShadow: 'inset 0 0 220px rgba(0,0,0,0.9)',
        }}
      />
    );
  },
});
