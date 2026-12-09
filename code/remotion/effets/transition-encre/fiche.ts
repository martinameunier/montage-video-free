/** Fiche de l'effet « Transition : tache d'encre ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'transition-encre',
  nom: "Transition : tache d'encre",
  description:
    "Une tache d'encre s'étale jusqu'à recouvrir l'écran puis se retire, comme sur une planche de manga.",
  genre: 'calque',
  famille: 'transition',
  dureeConseillee: 1.2,
  motsCles: ['transition', 'changement de scène', 'manga', 'encre', 'tache'],
  reglages: z.object({
    couleur: z.string().default('#111111'),
    x: z.number().min(0).max(100).default(50),
    y: z.number().min(0).max(100).default(50),
    irregularite: z.number().min(0).max(1).default(0.35).describe('0 = cercle parfait, 1 = tache très irrégulière.'),
  }),
});
