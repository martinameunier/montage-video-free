/** Fiche de l'effet « Glisser ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'glisser',
  nom: 'Glisser',
  description:
    "L'élément arrive en glissant depuis un côté (ou repart de ce côté).",
  genre: 'animation',
  famille: 'entree-sortie',
  usages: ['entree', 'sortie'],
  dureeConseillee: 0.6,
  motsCles: ['slide', 'arriver'],
  reglages: z.object({
    direction: z.enum(['gauche', 'droite', 'haut', 'bas']).default('bas').describe("Côté d'où vient l'élément."),
    distance: z.number().min(0).default(300).describe('Distance parcourue, en points.'),
    fondu: z.boolean().default(true),
  }),
});
