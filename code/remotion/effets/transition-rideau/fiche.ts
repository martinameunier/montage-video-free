/** Fiche de l'effet « Transition : rideau ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'transition-rideau',
  nom: 'Transition : rideau',
  description:
    'Deux panneaux se ferment au centre puis se rouvrent, comme un rideau de théâtre ou des portes.',
  genre: 'calque',
  famille: 'transition',
  dureeConseillee: 1.4,
  motsCles: ['transition', 'changement de scène', 'théâtre', 'portes'],
  reglages: z.object({
    couleur: z.string().default('#7A1020'),
    sens: z.enum(['horizontal', 'vertical']).default('horizontal'),
    plis: z.boolean().default(true).describe('Dessine des plis de tissu.'),
  }),
});
