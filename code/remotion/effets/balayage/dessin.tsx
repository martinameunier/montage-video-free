/** Dessin de l'effet « Balayage ». */
import { douce } from '../outils.ts';
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'animation',
  calculer: ({ progression, reglages }) => {
    const cache = (1 - douce(progression)) * 100;
    const decoupes = {
      gauche: `inset(0 ${cache}% 0 0)`,
      droite: `inset(0 0 0 ${cache}%)`,
      haut: `inset(0 0 ${cache}% 0)`,
      bas: `inset(${cache}% 0 0 0)`,
    };
    return { decoupe: decoupes[reglages.direction] };
  },
});
