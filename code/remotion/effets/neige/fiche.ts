/** Fiche de l'effet « Neige ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'neige',
  nom: 'Neige',
  description:
    'Flocons qui tombent doucement en oscillant (hiver, froid, magie de glace).',
  genre: 'calque',
  famille: 'superposition',
  motsCles: ['hiver', 'glace', 'flocons'],
  reglages: z.object({
    nombre: z.number().int().min(5).max(600).default(140),
    couleur: z.string().default('#FFFFFF'),
    vitesse: z.number().min(0).default(90).describe('Vitesse de chute, en points par seconde.'),
    opacite: z.number().min(0).max(1).default(0.9),
  }),
});
