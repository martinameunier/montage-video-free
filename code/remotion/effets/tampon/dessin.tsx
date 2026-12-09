/** Dessin de l'effet « Coup de tampon ». */
import { accelerer, borner, melanger } from '../outils.ts';
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'animation',
  calculer: ({ progression, reglages }) => {
    const arrivee = accelerer(Math.min(1, progression / 0.55));
    const apres = Math.max(0, (progression - 0.55) / 0.45);
    const vibration = apres > 0 ? Math.sin(apres * Math.PI * 3) * (1 - apres) : 0;
    return {
      echelle: melanger(reglages.force, 1, arrivee) * (1 + vibration * 0.04),
      rotation: vibration * reglages.choc,
      opacite: borner(progression * 5),
    };
  },
});
