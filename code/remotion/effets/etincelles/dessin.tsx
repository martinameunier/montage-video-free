/** Dessin de l'effet « Étincelles magiques ». */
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

      const y = hauteur - positionEnBoucle(p.y, reglages.vitesse * (0.3 + p.vitesse), temps, hauteur);
      const x = p.x + Math.sin(temps + p.phase) * 15;
      const eclat = Math.max(0, Math.sin(temps * (3 + p.vitesse * 4) + p.phase));
      const t = (4 + p.taille * 12) * eclat;
      // Étoile à quatre branches.
      const chemin = `M ${x} ${y - t} Q ${x} ${y} ${x + t} ${y} Q ${x} ${y} ${x} ${y + t} Q ${x} ${y} ${x - t} ${y} Q ${x} ${y} ${x} ${y - t} Z`;
      return <path key={i} d={chemin} fill={reglages.couleur} opacity={eclat} style={{ filter: `drop-shadow(0 0 4px ${reglages.couleur})` }} />;

    });
    return (
      <AbsoluteFill style={{ opacity: reglages.opacite }}>
        <svg width={largeur} height={hauteur}>{elements}</svg>
      </AbsoluteFill>
    );
  },
});
