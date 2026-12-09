/** Dessin de l'effet « Réglage des couleurs ». */
import React from 'react';
import { definirFiltre } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirFiltre<Reglages<typeof fiche>>({
  genre: 'filtre',
  Enveloppe: ({ reglages, children }) => <div style={{ filter: `brightness(${reglages.luminosite}) contrast(${reglages.contraste}) saturate(${reglages.saturation}) hue-rotate(${reglages.teinte}deg)` }}>{children}</div>,
});
