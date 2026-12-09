/** Dessin de l'effet « Texte barré ». */
import { ralentir } from '../outils.ts';
import { definirAnimation } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirAnimation<Reglages<typeof fiche>>({
  genre: 'animation',
  calculer: ({ progression, reglages }) => ({ barre: { part: ralentir(progression), couleur: reglages.couleur, epaisseur: reglages.epaisseur } }),
});
