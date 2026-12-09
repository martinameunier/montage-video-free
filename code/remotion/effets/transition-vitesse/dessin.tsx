/** Dessin de l'effet « Transition : vitesse ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { aleatoire, couverture, graineDepuisTexte } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, dureeImages, largeur, hauteur, idElement }) => {
    const c = couverture(image / Math.max(1, dureeImages), 0.05);
    const tirage = aleatoire(graineDepuisTexte(idElement) + image);
    const cx = largeur / 2;
    const cy = hauteur / 2;
    const r = Math.hypot(cx, cy);
    return (
      <AbsoluteFill>
        <svg width={largeur} height={hauteur}>
          {Array.from({ length: reglages.rayons }, (_, i) => {
            const a = tirage() * Math.PI * 2;
            const debut = r * (1 - c * (0.4 + tirage() * 0.5));
            return (
              <line key={i} x1={cx + Math.cos(a) * debut} y1={cy + Math.sin(a) * debut} x2={cx + Math.cos(a) * r} y2={cy + Math.sin(a) * r}
                stroke={reglages.couleur} strokeWidth={4 + tirage() * 10} strokeLinecap="round" opacity={c} />
            );
          })}
        </svg>
        <AbsoluteFill style={{ background: `radial-gradient(circle, transparent ${(1 - c) * 60}%, ${reglages.couleur} ${(1 - c) * 60 + 40}%)`, opacity: c }} />
      </AbsoluteFill>
    );
  },
});
