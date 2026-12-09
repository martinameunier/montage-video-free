/** Fiche de l'effet « Battement de cœur ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'battement-de-coeur',
  nom: 'Battement de cœur',
  description:
    'Double pulsation rapide puis pause, comme un cœur. Tension, suspense.',
  genre: 'animation',
  famille: 'mouvement',
  usages: ['mouvement'],
  motsCles: ['cœur', 'suspense', 'tension'],
  reglages: z.object({
    intensite: z.number().min(0).max(1).default(0.08),
    rythme: z.number().positive().default(70).describe('Battements par minute.'),
  }),
});
