/** Fiche de l'effet « Cœurs ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'coeurs',
  nom: 'Cœurs',
  description:
    'Petits cœurs qui montent (réactions, amour, « like »).',
  genre: 'calque',
  famille: 'superposition',
  motsCles: ['amour', 'like', 'réaction'],
  reglages: z.object({
    nombre: z.number().int().min(3).max(200).default(30),
    couleur: z.string().default('#FF4F7B'),
    vitesse: z.number().min(0).default(160),
    opacite: z.number().min(0).max(1).default(0.95),
  }),
});
