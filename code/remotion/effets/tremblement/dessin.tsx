/** Dessin de l'effet « Tremblement ». */
import { aleatoire } from '../outils.ts';
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'animation',
  calculer: ({ temps, reglages }) => {
    const hasard = aleatoire(Math.floor(temps * reglages.vitesse) + 1);
    return { dx: (hasard() - 0.5) * 2 * reglages.intensite, dy: (hasard() - 0.5) * 2 * reglages.intensite, rotation: (hasard() - 0.5) * reglages.intensite * 0.3 };
  },
});
