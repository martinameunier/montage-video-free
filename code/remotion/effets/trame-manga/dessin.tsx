/** Dessin de l'effet « Trame manga ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, largeur, hauteur, idElement }) => {
    const id = `trame-${idElement}`;
    const t = reglages.taille;
    return (
      <AbsoluteFill style={{ background: reglages.fond, opacity: reglages.opacite }}>
        <svg width={largeur} height={hauteur}>
          <defs>
            <pattern id={id} width={t} height={t} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <circle cx={t / 2} cy={t / 2} r={t * 0.32} fill={reglages.couleur} />
            </pattern>
            <radialGradient id={`${id}-masque-degrade`}>
              <stop offset="0.15" stopColor="black" />
              <stop offset="1" stopColor="white" />
            </radialGradient>
            <mask id={`${id}-masque`}>
              <rect width={largeur} height={hauteur} fill={reglages.degrade ? `url(#${id}-masque-degrade)` : 'white'} />
            </mask>
          </defs>
          <rect width={largeur} height={hauteur} fill={`url(#${id})`} mask={`url(#${id}-masque)`} />
        </svg>
      </AbsoluteFill>
    );
  },
});
