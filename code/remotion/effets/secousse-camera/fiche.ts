/** Fiche de l'effet « Secousse de caméra ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'secousse-camera',
  nom: 'Secousse de caméra',
  description:
    "Toute la scène tremble, comme après une explosion ou un choc. Diminue jusqu'à la fin de l'effet.",
  genre: 'camera',
  famille: 'camera',
  dureeConseillee: 0.6,
  motsCles: ['explosion', 'choc', 'impact', 'shake'],
  reglages: z.object({
    intensite: z.number().min(0).default(18).describe('Amplitude au départ, en points.'),
    vitesse: z.number().positive().default(30).describe('Secousses par seconde.'),
    amortir: z.boolean().default(true).describe("La secousse diminue jusqu'à la fin."),
  }),
});
