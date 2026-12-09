/** Fiche de l'effet « Rotation continue ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'rotation-continue',
  nom: 'Rotation continue',
  description:
    "L'élément tourne sans s'arrêter (sceau magique, roue, horloge…).",
  genre: 'animation',
  famille: 'mouvement',
  usages: ['mouvement'],
  motsCles: ['tourner', 'sceau'],
  reglages: z.object({
    vitesse: z.number().default(30).describe('Degrés par seconde (négatif = sens inverse).'),
  }),
});
