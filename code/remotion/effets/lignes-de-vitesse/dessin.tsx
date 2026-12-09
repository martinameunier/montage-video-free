/** Dessin de l'effet « Lignes de vitesse ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { aleatoire, graineDepuisTexte } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, largeur, hauteur, idElement }) => {
    const hasard = aleatoire(graineDepuisTexte(idElement));
    const horizontal = reglages.direction === 'gauche' || reglages.direction === 'droite';
    const sens = reglages.direction === 'gauche' || reglages.direction === 'haut' ? -1 : 1;
    const longueurEcran = horizontal ? largeur : hauteur;
    const traits = Array.from({ length: reglages.nombre }, (_, i) => {
      const position = hasard() * (horizontal ? hauteur : largeur);
      const longueur = 150 + hasard() * 500;
      const vitesse = reglages.vitesse * (0.5 + hasard());
      const course = longueurEcran + longueur;
      const avance = ((hasard() * course + image * vitesse) % course) - longueur;
      const debut = sens > 0 ? avance : longueurEcran - avance - longueur;
      const epaisseur = 1 + hasard() * 5;
      return horizontal ? (
        <rect key={i} x={debut} y={position} width={longueur} height={epaisseur} rx={epaisseur / 2} fill={reglages.couleur} opacity={0.3 + hasard() * 0.7} />
      ) : (
        <rect key={i} x={position} y={debut} width={epaisseur} height={longueur} rx={epaisseur / 2} fill={reglages.couleur} opacity={0.3 + hasard() * 0.7} />
      );
    });
    return (
      <AbsoluteFill style={{ opacity: reglages.opacite }}>
        <svg width={largeur} height={hauteur}>{traits}</svg>
      </AbsoluteFill>
    );
  },
});
