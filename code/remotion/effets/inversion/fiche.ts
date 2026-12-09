/** Fiche de l'effet « Inversion des couleurs ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'inversion',
  nom: 'Inversion des couleurs',
  description:
    'Inverse les couleurs, comme un négatif photo (monde parallèle, choc).',
  genre: 'filtre',
  famille: 'filtre',
  motsCles: ['négatif'],
  reglages: z.object({
    force: z.number().min(0).max(1).default(1),
  }),
});
