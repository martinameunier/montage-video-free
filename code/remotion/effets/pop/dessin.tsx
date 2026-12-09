/** Dessin de l'effet « Pop ». */
import { borner, melanger, rebondir } from '../outils.ts';
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'animation',
  calculer: ({ progression, reglages }) => ({
    echelle: melanger(reglages.departEchelle, 1, rebondir(progression, reglages.rebond)),
    opacite: borner(progression * 4),
  }),
});
