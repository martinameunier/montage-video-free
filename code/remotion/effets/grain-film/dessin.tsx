/** Dessin de l'effet « Grain de film ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, largeur, hauteur, idElement }) => {
    const id = `grain-${idElement}`;
    return (
      <AbsoluteFill style={{ opacity: reglages.intensite, mixBlendMode: 'overlay' }}>
        <svg width={largeur} height={hauteur}>
          <filter id={id}>
            {/* Une graine différente à chaque image fait « vivre » le grain. */}
            <feTurbulence type="fractalNoise" baseFrequency={reglages.taille} numOctaves={2} seed={image % 1000} stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width={largeur} height={hauteur} filter={`url(#${id})`} />
        </svg>
      </AbsoluteFill>
    );
  },
});
