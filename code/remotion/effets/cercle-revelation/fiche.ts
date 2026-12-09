/** Fiche de l'effet « Révélation en cercle ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'cercle-revelation',
  nom: 'Révélation en cercle',
  description:
    "L'élément se dévoile dans un cercle qui s'agrandit depuis son centre.",
  genre: 'animation',
  famille: 'entree-sortie',
  usages: ['entree', 'sortie'],
  dureeConseillee: 0.6,
  motsCles: ['iris', 'cercle'],
  reglages: z.object({
  }),
});
