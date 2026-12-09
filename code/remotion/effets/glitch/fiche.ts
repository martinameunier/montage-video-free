/** Fiche de l'effet « Glitch ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'glitch',
  nom: 'Glitch',
  description:
    "Apparition numérique saccadée, avec décalages et couleurs qui sautent. Pour le mystère, les pouvoirs, l'étrange.",
  genre: 'animation',
  famille: 'entree-sortie',
  usages: ['entree', 'sortie'],
  dureeConseillee: 0.6,
  motsCles: ['numérique', 'bug'],
  reglages: z.object({
    intensite: z.number().min(0).max(1).default(0.7),
  }),
});
