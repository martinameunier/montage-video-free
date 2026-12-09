/** Fiche de l'effet « Dérive ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'derive',
  nom: 'Dérive',
  description:
    "L'élément se déplace lentement en ligne droite (nuages, objet qui passe…).",
  genre: 'animation',
  famille: 'mouvement',
  usages: ['mouvement'],
  motsCles: ['déplacer', 'translation'],
  reglages: z.object({
    vitesseX: z.number().default(40).describe('Pixels par seconde vers la droite (négatif = vers la gauche).'),
    vitesseY: z.number().default(0).describe('Pixels par seconde vers le bas (négatif = vers le haut).'),
  }),
});
