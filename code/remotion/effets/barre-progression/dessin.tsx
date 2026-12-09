/** Dessin de l'effet « Barre de progression ». */
import React from 'react';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, dureeImages }) => (
    <div style={{ width: reglages.largeur, height: reglages.epaisseur, background: reglages.fond, borderRadius: reglages.epaisseur }}>
      <div style={{ width: `${Math.min(1, image / Math.max(1, dureeImages - 1)) * 100}%`, height: '100%', background: reglages.couleur, borderRadius: reglages.epaisseur }} />
    </div>
  ),
});
