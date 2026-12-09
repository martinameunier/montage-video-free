/** Fiche de l'effet « Grain de film ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'grain-film',
  nom: 'Grain de film',
  description:
    'Grain de pellicule qui bouge à chaque image (cinéma, ancien, ambiance).',
  genre: 'calque',
  famille: 'superposition',
  motsCles: ['pellicule', 'cinéma', 'bruit', 'vintage'],
  reglages: z.object({
    intensite: z.number().min(0).max(1).default(0.18),
    taille: z.number().min(0.2).max(3).default(0.9).describe('Finesse du grain (plus petit = plus fin).'),
  }),
});
