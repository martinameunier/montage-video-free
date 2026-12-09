/** Fiche de l'effet « Soulignement dessiné ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'soulignement',
  nom: 'Soulignement dessiné',
  description:
    'Un trait de feutre souligne un mot en se dessinant.',
  genre: 'calque',
  famille: 'element',
  dureeConseillee: 2,
  motsCles: ['souligner', 'insister', 'feutre'],
  reglages: z.object({
    couleur: z.string().default('#E8B64C'),
    largeur: z.number().min(40).max(3000).default(500),
    epaisseur: z.number().min(2).max(40).default(12),
    duree: z.number().min(0.1).max(5).default(0.4),
  }),
});
