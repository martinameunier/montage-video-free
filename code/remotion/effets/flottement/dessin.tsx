/** Dessin de l'effet « Flottement ». */
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'animation',
  calculer: ({ temps, reglages }) => ({ dy: Math.sin((temps / reglages.periode) * 2 * Math.PI) * reglages.amplitude }),
});
