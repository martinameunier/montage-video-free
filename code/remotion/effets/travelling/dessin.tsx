/** Dessin de l'effet « Travelling ». */
import { douce } from '../outils.ts';
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'camera',
  calculer: ({ progression, reglages }) => ({ echelle: reglages.zoom, dx: reglages.dx * douce(progression), dy: reglages.dy * douce(progression) }),
});
