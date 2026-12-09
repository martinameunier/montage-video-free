/** Dessin de l'effet « Brouillard ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps, largeur, hauteur, idElement }) => {
    const id = `brouillard-${idElement}`;
    const decalage = (image / fps) * reglages.vitesse;
    return (
      <AbsoluteFill style={{ opacity: reglages.densite }}>
        <svg width={largeur} height={hauteur}>
          <filter id={id} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.0025 0.006" numOctaves={3} seed={4} />
            <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.3 -0.35" />
          </filter>
          <g transform={`translate(${-(decalage % largeur)} 0)`}>
            <rect width={largeur * 2} height={hauteur} filter={`url(#${id})`} fill={reglages.couleur} />
          </g>
        </svg>
      </AbsoluteFill>
    );
  },
});
