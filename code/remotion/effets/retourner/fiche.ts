/** Fiche de l'effet « Retournement ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'retourner',
  nom: 'Retournement',
  description:
    "L'élément se retourne comme une carte qu'on dévoile.",
  genre: 'animation',
  famille: 'entree-sortie',
  usages: ['entree', 'sortie'],
  dureeConseillee: 0.6,
  motsCles: ['flip', 'carte'],
  reglages: z.object({
    sens: z.enum(['horizontal', 'vertical']).default('horizontal'),
  }),
});
