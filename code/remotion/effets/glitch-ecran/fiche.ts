/** Fiche de l'effet « Glitch d’écran ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'glitch-ecran',
  nom: 'Glitch d’écran',
  description:
    'Bandes colorées et décalages numériques par-dessus la scène (bug, piratage, pouvoir instable).',
  genre: 'calque',
  famille: 'superposition',
  motsCles: ['bug', 'piratage', 'numérique'],
  reglages: z.object({
    intensite: z.number().min(0).max(1).default(0.6),
    frequence: z.number().min(1).max(30).default(12).describe('Changements par seconde.'),
  }),
});
