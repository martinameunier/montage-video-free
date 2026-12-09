/** Fiche de l'effet « Élastique ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'elastique',
  nom: 'Élastique',
  description:
    "L'élément s'étire et s'écrase comme une gelée en apparaissant. Comique et dynamique.",
  genre: 'animation',
  famille: 'entree-sortie',
  usages: ['entree', 'sortie'],
  dureeConseillee: 0.8,
  motsCles: ['gelée', 'squash'],
  reglages: z.object({
    intensite: z.number().min(0).max(1).default(0.6),
  }),
});
