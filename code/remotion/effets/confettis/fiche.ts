/** Fiche de l'effet « Confettis ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'confettis',
  nom: 'Confettis',
  description:
    'Pluie de confettis colorés (victoire, annonce, fête, nouvel épisode).',
  genre: 'calque',
  famille: 'superposition',
  motsCles: ['fête', 'victoire', 'annonce'],
  reglages: z.object({
    nombre: z.number().int().min(5).max(500).default(120),
    vitesse: z.number().min(0).default(320),
    opacite: z.number().min(0).max(1).default(1),
  }),
});
