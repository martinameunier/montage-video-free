/** Fiche de l'effet « Vignette ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'vignette',
  nom: 'Vignette',
  description:
    "Assombrit les bords de l'image pour concentrer le regard au centre.",
  genre: 'calque',
  famille: 'superposition',
  motsCles: ['bords', 'sombre', 'concentration'],
  reglages: z.object({
    couleur: z.string().default('#000000'),
    force: z.number().min(0).max(1).default(0.7),
    taille: z.number().min(0).max(1).default(0.45).describe('Taille de la zone claire au centre.'),
  }),
});
