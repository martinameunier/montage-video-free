/** Fiche de l'effet « Balancement ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'balancement',
  nom: 'Balancement',
  description:
    "L'élément se balance de gauche à droite comme un pendule.",
  genre: 'animation',
  famille: 'mouvement',
  usages: ['mouvement'],
  motsCles: ['pendule', 'osciller'],
  reglages: z.object({
    angle: z.number().min(0).max(90).default(6).describe('Angle maximal, en degrés.'),
    periode: z.number().positive().default(2),
  }),
});
