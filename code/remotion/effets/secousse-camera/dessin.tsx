/** Dessin de l'effet « Secousse de caméra ». */
import { aleatoire } from '../outils.ts';
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'camera',
  calculer: ({ temps, progression, reglages }) => {
    const hasard = aleatoire(Math.floor(temps * reglages.vitesse) + 3);
    const force = reglages.intensite * (reglages.amortir ? 1 - progression : 1);
    // On agrandit un peu la scène pour que les bords ne se voient pas.
    return { dx: (hasard() - 0.5) * 2 * force, dy: (hasard() - 0.5) * 2 * force, rotation: (hasard() - 0.5) * force * 0.08, echelle: 1 + force / 500 };
  },
});
