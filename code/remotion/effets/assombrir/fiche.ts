/** Fiche de l'effet « Assombrir ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'assombrir',
  nom: 'Assombrir',
  description:
    "Rend l'élément plus sombre (ou plus clair) pour faire ressortir un texte par-dessus.",
  genre: 'filtre',
  famille: 'filtre',
  motsCles: ['sombre', 'luminosité'],
  reglages: z.object({
    luminosite: z.number().min(0).max(3).default(0.45).describe('1 = normal, moins de 1 = plus sombre, plus de 1 = plus clair.'),
  }),
});
