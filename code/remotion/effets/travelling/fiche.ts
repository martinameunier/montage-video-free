/** Fiche de l'effet « Travelling ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'travelling',
  nom: 'Travelling',
  description:
    'La caméra glisse lentement sur la scène (de gauche à droite, de haut en bas…).',
  genre: 'camera',
  famille: 'camera',
  dureeConseillee: 3,
  motsCles: ['panoramique', 'pan'],
  reglages: z.object({
    dx: z.number().default(-80).describe('Déplacement horizontal total, en points.'),
    dy: z.number().default(0).describe('Déplacement vertical total, en points.'),
    zoom: z.number().min(1).max(2).default(1.1).describe('Zoom pour ne pas voir les bords.'),
  }),
});
