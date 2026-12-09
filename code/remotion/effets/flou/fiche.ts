/** Fiche de l'effet « Flou ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'flou',
  nom: 'Flou',
  description:
    "Floute l'élément (arrière-plan, effet de profondeur, information cachée).",
  genre: 'filtre',
  famille: 'filtre',
  motsCles: ['blur', 'profondeur'],
  reglages: z.object({
    rayon: z.number().min(0).max(100).default(12).describe('Flou, en points.'),
  }),
});
