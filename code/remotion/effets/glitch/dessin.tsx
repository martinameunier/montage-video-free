/** Dessin de l'effet « Glitch ». */
import { aleatoire } from '../outils.ts';
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'animation',
  calculer: ({ progression, reglages, fps }) => {
    if (progression >= 1) return {};
    const hasard = aleatoire(Math.floor(progression * fps * 2) + 7);
    const force = (1 - progression) * reglages.intensite;
    return {
      dx: (hasard() - 0.5) * 80 * force,
      dy: (hasard() - 0.5) * 20 * force,
      opacite: hasard() < 0.25 * force ? 0.2 : 1,
      filtre: `hue-rotate(${Math.round((hasard() - 0.5) * 180 * force)}deg) saturate(${1 + force * 2})`,
      decoupe: hasard() < 0.4 ? `inset(${hasard() * 40}% 0 ${hasard() * 40}% 0)` : undefined,
    };
  },
});
