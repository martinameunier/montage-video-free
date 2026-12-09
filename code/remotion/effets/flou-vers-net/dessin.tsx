/** Dessin de l'effet « Flou vers net ». */
import { douce, ralentir } from '../outils.ts';
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'animation',
  calculer: ({ progression, reglages }) => ({ flou: reglages.flou * (1 - ralentir(progression)), opacite: douce(progression * 1.3) }),
});
