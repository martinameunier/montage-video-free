/** Dessin de l'effet « Traits de vitesse ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { aleatoire, graineDepuisTexte } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, largeur, hauteur, dureeImages, idElement }) => {
    const hasard = aleatoire(graineDepuisTexte(idElement));
    const fondu = Math.min(1, image / 4, (dureeImages - image) / 6);
    const traits = Array.from({ length: reglages.nombre }, (_, i) => {
      const angle = (i / reglages.nombre) * Math.PI * 2 + hasard() * 0.05;
      const depart = reglages.rayonInterieur + hasard() * 160 - image * reglages.vitesse * (0.6 + hasard() * 0.8);
      const epaisseur = 2 + hasard() * reglages.epaisseur;
      const loin = Math.hypot(largeur, hauteur);
      const ex = Math.cos(angle + 0.012), ey = Math.sin(angle + 0.012), fx = Math.cos(angle - 0.012), fy = Math.sin(angle - 0.012);
      const cx = (reglages.centreX / 100) * largeur, cy = (reglages.centreY / 100) * hauteur;
      // Chaque trait est un triangle fin : pointu côté centre, large vers le bord.
      const pointe = `${cx + Math.cos(angle) * Math.max(0, depart)},${cy + Math.sin(angle) * Math.max(0, depart)}`;
      const largeurTrait = epaisseur / 2;
      const b1 = `${cx + ex * loin - ey * largeurTrait},${cy + ey * loin + ex * largeurTrait}`;
      const b2 = `${cx + fx * loin + fy * largeurTrait},${cy + fy * loin - fx * largeurTrait}`;
      return <polygon key={i} points={`${pointe} ${b1} ${b2}`} fill={reglages.couleur} />;
    });
    return (
      <AbsoluteFill style={{ opacity: reglages.opacite * Math.max(0, fondu) }}>
        <svg width={largeur} height={hauteur}>{traits}</svg>
      </AbsoluteFill>
    );
  },
});
