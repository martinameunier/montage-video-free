/** Dessin de l'effet « Zoom ». */
import { douce, melanger, ralentir } from '../outils.ts';
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'animation',
  calculer: ({ progression, reglages }) => ({
    echelle: melanger(reglages.depart, 1, ralentir(progression)),
    opacite: reglages.fondu ? douce(progression) : 1,
  }),
});
