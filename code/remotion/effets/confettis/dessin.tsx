/** Dessin de l'effet « Confettis ». */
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

      const couleurs = ['#E8B64C', '#4FA3FF', '#E0412F', '#4CC38A', '#F6A5C0', '#FFFFFF'];
      const y = positionEnBoucle(p.y - hauteur, reglages.vitesse * (0.6 + p.vitesse), temps, hauteur);
      const x = p.x + Math.sin(temps * 3 + p.phase) * 40;
      const angle = temps * 360 * (p.vitesse + 0.3) + p.phase * 57;
      const largeurConfetti = 8 + p.taille * 10;
      return <rect key={i} x={x} y={y} width={largeurConfetti} height={largeurConfetti * 0.45} fill={couleurs[i % couleurs.length]} transform={`rotate(${angle} ${x} ${y})`} />;

    });
    return (
      <AbsoluteFill style={{ opacity: reglages.opacite }}>
        <svg width={largeur} height={hauteur}>{elements}</svg>
      </AbsoluteFill>
    );
  },
});
