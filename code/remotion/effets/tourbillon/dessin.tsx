/** Dessin de l'effet « Tourbillon ». */
import { borner, ralentir } from '../outils.ts';
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'animation',
  calculer: ({ progression, reglages }) => {
    const p = ralentir(progression);
    return { rotation: (1 - p) * 360 * reglages.tours, echelle: p, opacite: borner(progression * 3) };
  },
});
