/** Dessin de l'effet « Élastique ». */
import { borner, rebondir } from '../outils.ts';
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'animation',
  calculer: ({ progression, reglages }) => {
    const oscillation = Math.sin(progression * Math.PI * 4) * (1 - progression) * reglages.intensite * 0.5;
    return { echelle: rebondir(progression, 0.3), echelleX: 1 + oscillation, echelleY: 1 - oscillation, opacite: borner(progression * 4) };
  },
});
