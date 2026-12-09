/** Fiche de l'effet « Trame manga ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'trame-manga',
  nom: 'Trame manga',
  description:
    'Trame de points façon bande dessinée, en fond ou par-dessus une image. Le dégradé de points va du centre vers les bords.',
  genre: 'calque',
  famille: 'superposition',
  motsCles: ['bd', 'points', 'halftone', 'comics'],
  reglages: z.object({
    couleur: z.string().default('#000000'),
    fond: z.string().default('transparent').describe('Couleur de fond (transparent pour superposer).'),
    taille: z.number().min(4).max(80).default(18).describe('Espacement des points, en points.'),
    opacite: z.number().min(0).max(1).default(0.25),
    degrade: z.boolean().default(true).describe('Points plus gros vers les bords.'),
  }),
});
