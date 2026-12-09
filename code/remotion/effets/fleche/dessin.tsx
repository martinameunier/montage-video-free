/** Dessin de l'effet « Flèche ». */
import React from 'react';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps }) => {
    const rotation = { bas: 0, gauche: 90, haut: 180, droite: 270 }[reglages.direction];
    const rebond = Math.abs(Math.sin((image / fps) * Math.PI * 2)) * reglages.amplitude;
    const t = reglages.taille;
    return (
      <div style={{ transform: `rotate(${rotation}deg) translateY(${rebond}px)` }}>
        <svg width={t} height={t} viewBox="0 0 100 100" style={{ overflow: 'visible', filter: 'drop-shadow(0 8px 0 rgba(0,0,0,0.35))' }}>
          <path d="M 35 0 L 65 0 L 65 50 L 90 50 L 50 98 L 10 50 L 35 50 Z" fill={reglages.couleur} stroke="#1A1A1A" strokeWidth={5} strokeLinejoin="round" />
        </svg>
      </div>
    );
  },
});
