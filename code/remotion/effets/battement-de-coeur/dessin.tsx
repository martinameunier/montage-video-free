/** Dessin de l'effet « Battement de cœur ». */
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'animation',
  calculer: ({ temps, reglages }) => {
    const phase = (temps * reglages.rythme) / 60 % 1;
    const coup = (centre: number) => Math.exp(-Math.pow((phase - centre) / 0.05, 2));
    return { echelle: 1 + (coup(0.1) + 0.7 * coup(0.3)) * reglages.intensite };
  },
});
