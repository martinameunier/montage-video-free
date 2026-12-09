/** Dessin de l'effet « Braises ». */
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

      const y = hauteur - positionEnBoucle(p.y, reglages.vitesse * (0.5 + p.vitesse), temps, hauteur);
      const x = p.x + Math.sin(temps * 2 + p.phase) * 25 * p.taille;
      const scintille = 0.5 + 0.5 * Math.sin(temps * 9 + p.phase * 3);
      return <circle key={i} cx={x} cy={y} r={1.5 + p.taille * 4} fill={reglages.couleur} opacity={0.3 + 0.7 * scintille} style={{ filter: `drop-shadow(0 0 6px ${reglages.couleur})` }} />;

    });
    return (
      <AbsoluteFill style={{ opacity: reglages.opacite }}>
        <svg width={largeur} height={hauteur}>{elements}</svg>
      </AbsoluteFill>
    );
  },
});
