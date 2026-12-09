/** Dessin de l'effet « Zoom lent (Ken Burns) ». */
import { melanger } from '../outils.ts';
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'animation',
  calculer: ({ progression, reglages }) => ({
    echelle: melanger(1, reglages.zoomFinal, progression),
    dx: reglages.deriveX * progression,
    dy: reglages.deriveY * progression,
  }),
});
