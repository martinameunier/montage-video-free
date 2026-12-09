/** Dessin de l'effet « Glisser ». */
import { douce, ralentir } from '../outils.ts';
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'animation',
  calculer: ({ progression, reglages }) => {
    const reste = (1 - ralentir(progression)) * reglages.distance;
    const decalage = { gauche: { dx: -reste }, droite: { dx: reste }, haut: { dy: -reste }, bas: { dy: reste } }[reglages.direction];
    return { ...decalage, opacite: reglages.fondu ? douce(progression * 1.5) : 1 };
  },
});
