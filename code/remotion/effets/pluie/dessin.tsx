/** Dessin de l'effet « Pluie ». */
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

      const y = positionEnBoucle(p.y, reglages.vitesse * (0.7 + p.vitesse * 0.6), temps, hauteur, 120);
      const pente = Math.tan((reglages.inclinaison * Math.PI) / 180);
      const x = p.x + y * pente;
      const longueur = 40 + p.taille * 60;
      return <line key={i} x1={x} y1={y} x2={x - longueur * pente} y2={y - longueur} stroke={reglages.couleur} strokeWidth={1.5 + p.taille * 2} strokeLinecap="round" />;

    });
    return (
      <AbsoluteFill style={{ opacity: reglages.opacite }}>
        <svg width={largeur} height={hauteur}>{elements}</svg>
      </AbsoluteFill>
    );
  },
});
