/** Dessin de l'effet « Éclairs ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { aleatoire, graineDepuisTexte } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, dureeImages, largeur, hauteur, idElement }) => {
    // Chaque éclair dure 6 images, répartis sur la durée de l'effet.
    const duree = 6;
    const ecart = Math.max(duree, Math.floor(dureeImages / reglages.nombre));
    const numero = Math.floor(image / ecart);
    const local = image - numero * ecart;
    if (numero >= reglages.nombre || local >= duree) return null;
    const hasard = aleatoire(graineDepuisTexte(idElement) + numero * 97);
    let x = largeur * (0.2 + hasard() * 0.6);
    let y = 0;
    const points = [`${x},${y}`];
    while (y < hauteur * (0.55 + hasard() * 0.4)) {
      x += (hasard() - 0.5) * 140;
      y += 40 + hasard() * 90;
      points.push(`${x},${y}`);
    }
    const intensite = 1 - local / duree;
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ background: reglages.couleur, opacity: 0.35 * intensite }} />
        <svg width={largeur} height={hauteur} style={{ filter: `drop-shadow(0 0 18px ${reglages.couleur})` }}>
          <polyline points={points.join(' ')} fill="none" stroke="#FFFFFF" strokeWidth={reglages.epaisseur} strokeLinejoin="bevel" opacity={intensite} />
          <polyline points={points.join(' ')} fill="none" stroke={reglages.couleur} strokeWidth={reglages.epaisseur * 3} strokeLinejoin="bevel" opacity={0.4 * intensite} />
        </svg>
      </AbsoluteFill>
    );
  },
});
