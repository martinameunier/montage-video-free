/** Fiche de l'effet « Pixeliser ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'pixeliser',
  nom: 'Pixeliser',
  description:
    "Transforme l'élément en gros pixels (effet rétro, censure, transition vers le pixel art).",
  genre: 'filtre',
  famille: 'filtre',
  motsCles: ['pixel', 'rétro', 'mosaïque', 'censure'],
  reglages: z.object({
    taille: z.number().int().min(2).max(80).default(12).describe('Taille des carrés, en points.'),
  }),
});
