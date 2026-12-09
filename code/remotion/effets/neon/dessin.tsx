/** Dessin de l'effet « Allumage néon ». */
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'animation',
  calculer: ({ progression }) => {
    // Suite de clignotements fixe : éteint, allumé, éteint… puis allumé pour de bon.
    const marches = [0, 1, 0, 0.4, 0, 1, 0.2, 1];
    const i = Math.min(marches.length - 1, Math.floor(progression * marches.length));
    return { opacite: progression >= 1 ? 1 : marches[i] };
  },
});
