/** Dessin de l'effet « Cœurs ». */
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

      const y = hauteur - positionEnBoucle(p.y, reglages.vitesse * (0.5 + p.vitesse), temps, hauteur, 80);
      const x = p.x + Math.sin(temps * 1.5 + p.phase) * 40;
      const t = 14 + p.taille * 24;
      const chemin = `M ${x} ${y + t * 0.35} C ${x - t} ${y - t * 0.4}, ${x - t * 0.45} ${y - t}, ${x} ${y - t * 0.45} C ${x + t * 0.45} ${y - t}, ${x + t} ${y - t * 0.4}, ${x} ${y + t * 0.35} Z`;
      return <path key={i} d={chemin} fill={reglages.couleur} opacity={0.6 + p.teinte * 0.4} />;

    });
    return (
      <AbsoluteFill style={{ opacity: reglages.opacite }}>
        <svg width={largeur} height={hauteur}>{elements}</svg>
      </AbsoluteFill>
    );
  },
});
