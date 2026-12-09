/** Fiche de l'effet « Zoom lent (Ken Burns) ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'ken-burns',
  nom: 'Zoom lent (Ken Burns)',
  description:
    'Zoom très lent et léger déplacement sur une image fixe, comme dans les documentaires.',
  genre: 'animation',
  famille: 'mouvement',
  usages: ['mouvement'],
  motsCles: ['documentaire', 'zoom lent', 'panoramique'],
  reglages: z.object({
    zoomFinal: z.number().min(0.5).max(3).default(1.15).describe('Taille à la fin (1,15 = +15 %).'),
    deriveX: z.number().default(-30).describe('Déplacement horizontal total, en points.'),
    deriveY: z.number().default(-20).describe('Déplacement vertical total, en points.'),
  }),
});
