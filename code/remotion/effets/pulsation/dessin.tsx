/** Dessin de l'effet « Pulsation ». */
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'animation',
  calculer: ({ temps, reglages }) => ({ echelle: 1 + Math.sin((temps / reglages.periode) * 2 * Math.PI) * reglages.amplitude }),
});
