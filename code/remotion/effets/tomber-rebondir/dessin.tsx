/** Dessin de l'effet « Tomber et rebondir ». */
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'animation',
  calculer: ({ progression, reglages }) => {
    // Chute puis rebonds de plus en plus petits (valeur absolue d'un cosinus amorti).
    const t = progression;
    const amorti = Math.exp(-4 * t) * Math.abs(Math.cos(Math.PI * (reglages.rebonds + 0.5) * t * t));
    return { dy: -reglages.hauteur * (t >= 1 ? 0 : amorti), opacite: t > 0 ? 1 : 0 };
  },
});
