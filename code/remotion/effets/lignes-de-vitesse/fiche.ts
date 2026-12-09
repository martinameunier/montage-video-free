/** Fiche de l'effet « Lignes de vitesse ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'lignes-de-vitesse',
  nom: 'Lignes de vitesse',
  description:
    'Traînées horizontales (ou verticales) qui filent : course, poursuite, déplacement rapide.',
  genre: 'calque',
  famille: 'superposition',
  motsCles: ['course', 'vitesse', 'mouvement'],
  reglages: z.object({
    couleur: z.string().default('#FFFFFF'),
    direction: z.enum(['gauche', 'droite', 'haut', 'bas']).default('gauche').describe('Sens du défilement.'),
    nombre: z.number().int().min(5).max(150).default(40),
    vitesse: z.number().min(0).default(70).describe('Pixels par image.'),
    opacite: z.number().min(0).max(1).default(0.6),
  }),
});
