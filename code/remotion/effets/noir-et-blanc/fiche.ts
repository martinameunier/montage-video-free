/** Fiche de l'effet « Noir et blanc ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'noir-et-blanc',
  nom: 'Noir et blanc',
  description:
    'Retire les couleurs (souvenir, flash-back, passé).',
  genre: 'filtre',
  famille: 'filtre',
  motsCles: ['gris', 'flashback', 'souvenir'],
  reglages: z.object({
    force: z.number().min(0).max(1).default(1).describe('0 = couleurs intactes, 1 = noir et blanc complet.'),
    contraste: z.number().min(0).max(3).default(1.1),
  }),
});
