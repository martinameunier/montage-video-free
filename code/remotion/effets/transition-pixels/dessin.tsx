/** Dessin de l'effet « Transition : pixels ». */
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
    const colonnes = Math.ceil(largeur / reglages.taille);
    const lignes = Math.ceil(hauteur / reglages.taille);
    // Chaque case reçoit un seuil fixe : elle est visible quand la couverture le dépasse.
    const tirage = aleatoire(graineDepuisTexte(idElement));
    const cases: React.ReactNode[] = [];
    for (let l = 0; l < lignes; l++) {
      for (let k = 0; k < colonnes; k++) {
        const seuil = tirage() * 0.98;
        if (c > seuil) {
          cases.push(<rect key={`${l}-${k}`} x={k * reglages.taille} y={l * reglages.taille} width={reglages.taille + 1} height={reglages.taille + 1} fill={reglages.couleur} />);
        }
      }
    }
    return (
      <AbsoluteFill>
        <svg width={largeur} height={hauteur} shapeRendering="crispEdges">{cases}</svg>
      </AbsoluteFill>
    );
  },
});
