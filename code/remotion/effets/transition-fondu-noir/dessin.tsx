/** Dessin de l'effet « Transition : fondu au noir ». */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { couverture, phaseRetour } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, dureeImages }) => (
    <AbsoluteFill style={{ background: reglages.couleur, opacity: couverture(image / Math.max(1, dureeImages)) }} />
  ),
});
