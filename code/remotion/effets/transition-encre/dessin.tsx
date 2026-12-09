/** Dessin de l'effet « Transition : tache d'encre ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { aleatoire, couverture, graineDepuisTexte } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, dureeImages, largeur, hauteur, idElement }) => {
    const c = couverture(image / Math.max(1, dureeImages), 0.1);
    const tirage = aleatoire(graineDepuisTexte(idElement));
    const cx = (reglages.x / 100) * largeur;
    const cy = (reglages.y / 100) * hauteur;
    const rMax = Math.hypot(Math.max(cx, largeur - cx), Math.max(cy, hauteur - cy)) * (1 + reglages.irregularite);
    // Contour de la tache : 36 points dont le rayon varie un peu, qui ondulent avec le temps.
    const variations = Array.from({ length: 36 }, () => tirage());
    const points = variations.map((v, i) => {
      const a = (i / variations.length) * Math.PI * 2;
      const onde = 1 + reglages.irregularite * (v - 0.5 + 0.15 * Math.sin(image * 0.2 + i));
      const r = rMax * c * onde;
      return `${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`;
    });
    // Quelques éclaboussures autour.
    const gouttes = Array.from({ length: 10 }, () => ({ a: tirage() * Math.PI * 2, d: 1.05 + tirage() * 0.4, t: 10 + tirage() * 40 }));
    return (
      <AbsoluteFill>
        <svg width={largeur} height={hauteur}>
          <polygon points={points.join(' ')} fill={reglages.couleur} strokeLinejoin="round" stroke={reglages.couleur} strokeWidth={30} />
          {gouttes.map((g, i) => (
            <circle key={i} cx={cx + Math.cos(g.a) * rMax * c * g.d * 0.8} cy={cy + Math.sin(g.a) * rMax * c * g.d * 0.8} r={g.t * c} fill={reglages.couleur} />
          ))}
        </svg>
      </AbsoluteFill>
    );
  },
});
