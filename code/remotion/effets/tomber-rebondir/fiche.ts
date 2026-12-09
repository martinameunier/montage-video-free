/** Fiche de l'effet « Tomber et rebondir ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'tomber-rebondir',
  nom: 'Tomber et rebondir',
  description:
    "L'élément tombe du haut de l'écran et rebondit au sol. Ludique, pour un objet ou un mot-clé.",
  genre: 'animation',
  famille: 'entree-sortie',
  usages: ['entree', 'sortie'],
  dureeConseillee: 1,
  motsCles: ['chute', 'gravité'],
  reglages: z.object({
    hauteur: z.number().min(0).default(900).describe('Hauteur de chute, en points.'),
    rebonds: z.number().int().min(0).max(4).default(2).describe('Nombre de rebonds.'),
  }),
});
