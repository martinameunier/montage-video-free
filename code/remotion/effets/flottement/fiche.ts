/** Fiche de l'effet « Flottement ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'flottement',
  nom: 'Flottement',
  description:
    "L'élément monte et descend doucement, comme s'il flottait. Donne de la vie à une image fixe.",
  genre: 'animation',
  famille: 'mouvement',
  usages: ['mouvement'],
  motsCles: ['flotter', 'respirer'],
  reglages: z.object({
    amplitude: z.number().min(0).default(14).describe('Hauteur du mouvement, en points.'),
    periode: z.number().positive().default(3).describe("Durée d'un aller-retour, en secondes."),
  }),
});
