/** Fiche de l'effet « Pétales ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'petales',
  nom: 'Pétales',
  description:
    'Pétales qui tombent en tournoyant (romance, printemps, souvenir doux).',
  genre: 'calque',
  famille: 'superposition',
  motsCles: ['fleurs', 'romance', 'sakura'],
  reglages: z.object({
    nombre: z.number().int().min(5).max(300).default(45),
    couleur: z.string().default('#F6A5C0'),
    vitesse: z.number().min(0).default(110),
    opacite: z.number().min(0).max(1).default(0.95),
  }),
});
