/** Dessin de l'effet « Bandes cinéma ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { ralentir } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps, dureeImages, hauteur }) => {
    const entree = reglages.arrivee > 0 ? ralentir(image / (reglages.arrivee * fps)) : 1;
    const sortie = reglages.arrivee > 0 ? ralentir((dureeImages - image) / (reglages.arrivee * fps)) : 1;
    const h = (reglages.hauteur / 100) * hauteur * Math.min(entree, sortie);
    return (
      <AbsoluteFill>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: h, background: reglages.couleur }} />
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: h, background: reglages.couleur }} />
      </AbsoluteFill>
    );
  },
});
