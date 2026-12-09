/** Fiche de l'effet « Aberration chromatique ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'aberration-chromatique',
  nom: 'Aberration chromatique',
  description:
    'Décale le rouge et le bleu, comme un écran déréglé ou une vision troublée.',
  genre: 'filtre',
  famille: 'filtre',
  motsCles: ['glitch', 'rgb', 'vhs'],
  reglages: z.object({
    decalage: z.number().min(0).max(40).default(6).describe('Décalage des couleurs, en points.'),
    vibration: z.boolean().default(true).describe('Le décalage varie à chaque image.'),
  }),
});
