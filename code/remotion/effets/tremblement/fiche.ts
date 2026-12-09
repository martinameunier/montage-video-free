/** Fiche de l'effet « Tremblement ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'tremblement',
  nom: 'Tremblement',
  description:
    "L'élément tremble nerveusement. Pour la peur, la colère, un pouvoir qui déborde.",
  genre: 'animation',
  famille: 'mouvement',
  usages: ['mouvement'],
  motsCles: ['shake', 'peur', 'secousse'],
  reglages: z.object({
    intensite: z.number().min(0).default(6).describe('Amplitude, en points.'),
    vitesse: z.number().positive().default(24).describe('Secousses par seconde.'),
  }),
});
