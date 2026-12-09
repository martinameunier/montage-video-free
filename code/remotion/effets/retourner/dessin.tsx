/** Dessin de l'effet « Retournement ». */
import { ralentir } from '../outils.ts';
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'animation',
  calculer: ({ progression, reglages }) => {
    const angle = (1 - ralentir(progression)) * 90;
    return reglages.sens === 'horizontal' ? { rotationY: angle } : { echelleY: Math.cos((angle * Math.PI) / 180) };
  },
});
