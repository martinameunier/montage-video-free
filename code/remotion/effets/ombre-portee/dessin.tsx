/** Dessin de l'effet « Ombre portée ». */
import React from 'react';
import { definirFiltre } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirFiltre<Reglages<typeof fiche>>({
  genre: 'filtre',
  Enveloppe: ({ reglages, children }) => <div style={{ filter: `drop-shadow(${reglages.x}px ${reglages.y}px ${reglages.flou}px ${reglages.couleur})` }}>{children}</div>,
});
