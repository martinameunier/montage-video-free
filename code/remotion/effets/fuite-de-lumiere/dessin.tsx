/** Dessin de l'effet « Fuite de lumière ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps }) => {
    const t = (image / fps) * reglages.vitesse;
    const x1 = 30 + Math.sin(t * 0.7) * 40, y1 = 20 + Math.cos(t * 0.5) * 25;
    const x2 = 70 + Math.cos(t * 0.6) * 35, y2 = 80 + Math.sin(t * 0.4) * 20;
    return (
      <AbsoluteFill
        style={{
          mixBlendMode: 'screen',
          opacity: reglages.opacite,
          background: `radial-gradient(circle at ${x1}% ${y1}%, ${reglages.couleur1} 0%, transparent 45%), radial-gradient(circle at ${x2}% ${y2}%, ${reglages.couleur2} 0%, transparent 40%)`,
          filter: 'blur(30px)',
        }}
      />
    );
  },
});
