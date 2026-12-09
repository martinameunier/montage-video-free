/** Fiche de l'effet « Flou vers net ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'flou-vers-net',
  nom: 'Flou vers net',
  description:
    "L'élément passe du flou au net, comme une mise au point. Élégant pour les citations.",
  genre: 'animation',
  famille: 'entree-sortie',
  usages: ['entree', 'sortie'],
  dureeConseillee: 0.8,
  motsCles: ['mise au point', 'blur'],
  reglages: z.object({
    flou: z.number().min(0).max(100).default(30).describe('Flou de départ, en points.'),
  }),
});
