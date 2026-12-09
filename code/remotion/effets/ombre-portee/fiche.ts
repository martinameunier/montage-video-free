/** Fiche de l'effet « Ombre portée ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'ombre-portee',
  nom: 'Ombre portée',
  description:
    "Ombre sous l'élément pour le détacher du fond.",
  genre: 'filtre',
  famille: 'filtre',
  motsCles: ['ombre', 'relief'],
  reglages: z.object({
    couleur: z.string().default('#000000B0'),
    x: z.number().default(0),
    y: z.number().default(14),
    flou: z.number().min(0).default(18),
  }),
});
