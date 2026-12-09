/** Dessin de l'effet « Pétales ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { aleatoire, graineDepuisTexte, positionEnBoucle } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps, largeur, hauteur, idElement }) => {
    const hasard = aleatoire(graineDepuisTexte(idElement));
    const temps = image / fps;
    const elements = Array.from({ length: reglages.nombre }, (_, i) => {
      const p = { x: hasard() * largeur, y: hasard() * hauteur, taille: hasard(), vitesse: hasard(), phase: hasard() * Math.PI * 2, teinte: hasard() };

      const y = positionEnBoucle(p.y, reglages.vitesse * (0.6 + p.vitesse), temps, hauteur);
      const x = p.x + Math.sin(temps * 1.2 + p.phase) * 60;
      const angle = temps * 90 * (p.vitesse - 0.5) * 2 + p.phase * 50;
      const t = 10 + p.taille * 14;
      return <ellipse key={i} cx={x} cy={y} rx={t} ry={t * 0.55} fill={reglages.couleur} opacity={0.7 + p.teinte * 0.3} transform={`rotate(${angle} ${x} ${y})`} />;

    });
    return (
      <AbsoluteFill style={{ opacity: reglages.opacite }}>
        <svg width={largeur} height={hauteur}>{elements}</svg>
      </AbsoluteFill>
    );
  },
});
