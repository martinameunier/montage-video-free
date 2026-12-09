/** Dessin de l'effet « Dérive ». */
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'animation',
  calculer: ({ temps, reglages }) => ({ dx: temps * reglages.vitesseX, dy: temps * reglages.vitesseY }),
});
