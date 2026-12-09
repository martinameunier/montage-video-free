/** Fiche de l'effet « Lueur ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'lueur',
  nom: 'Lueur',
  description:
    "Halo lumineux autour de l'élément (pouvoir, magie, objet important). Peut pulser.",
  genre: 'filtre',
  famille: 'filtre',
  motsCles: ['halo', 'magie', 'pouvoir', 'glow'],
  reglages: z.object({
    couleur: z.string().default('#4FA3FF').describe('Couleur de la lueur.'),
    rayon: z.number().min(0).max(200).default(24).describe('Taille du halo, en points.'),
    pulsation: z.number().min(0).max(1).default(0).describe('0 = fixe ; 1 = le halo respire fortement.'),
  }),
});
