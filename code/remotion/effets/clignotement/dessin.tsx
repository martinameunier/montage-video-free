/** Dessin de l'effet « Clignotement ». */
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'animation',
  calculer: ({ temps, reglages }) => ({ opacite: (temps / reglages.periode) % 1 < 0.5 ? 1 : reglages.minimum }),
});
