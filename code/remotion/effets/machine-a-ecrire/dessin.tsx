/** Dessin de l'effet « Machine à écrire ». */
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'animation',
  calculer: ({ progression }) => ({ revelationTexte: { part: progression, par: 'lettre' } }),
});
