/** Dessin de l'effet « Inversion des couleurs ». */
import React from 'react';
import { definirFiltre } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirFiltre<Reglages<typeof fiche>>({
  genre: 'filtre',
  Enveloppe: ({ reglages, children }) => <div style={{ filter: `invert(${reglages.force})` }}>{children}</div>,
});
