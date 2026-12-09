/** Fiche de l'effet « Tourbillon ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'tourbillon',
  nom: 'Tourbillon',
  description:
    "L'élément arrive en tournant sur lui-même et en grandissant.",
  genre: 'animation',
  famille: 'entree-sortie',
  usages: ['entree', 'sortie'],
  dureeConseillee: 0.7,
  motsCles: ['rotation', 'spin'],
  reglages: z.object({
    tours: z.number().min(-5).max(5).default(1).describe('Nombre de tours (négatif = sens inverse).'),
  }),
});
