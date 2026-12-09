/** Fiche de l'effet « Sépia ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'sepia',
  nom: 'Sépia',
  description:
    'Teinte brune de vieille photo (passé lointain, archives, légende).',
  genre: 'filtre',
  famille: 'filtre',
  motsCles: ['vieux', 'ancien', 'photo'],
  reglages: z.object({
    force: z.number().min(0).max(1).default(0.85),
  }),
});
