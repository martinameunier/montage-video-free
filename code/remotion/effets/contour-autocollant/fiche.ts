/** Fiche de l'effet « Contour autocollant ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'contour-autocollant',
  nom: 'Contour autocollant',
  description:
    "Contour épais autour d'une image détourée, comme un autocollant. Idéal pour les portraits pixel art et le Stickman.",
  genre: 'filtre',
  famille: 'filtre',
  motsCles: ['sticker', 'contour', 'détourage'],
  reglages: z.object({
    couleur: z.string().default('#FFFFFF').describe('Couleur du contour.'),
    epaisseur: z.number().min(1).max(30).default(8).describe('Épaisseur, en points.'),
  }),
});
