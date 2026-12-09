/** Fiche de l'effet « Écran cathodique ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'lignes-crt',
  nom: 'Écran cathodique',
  description:
    "Lignes horizontales et léger scintillement d'un vieil écran (jeu vidéo rétro, vidéo de surveillance).",
  genre: 'calque',
  famille: 'superposition',
  motsCles: ['rétro', 'vhs', 'scanlines', 'arcade'],
  reglages: z.object({
    espacement: z.number().min(2).max(20).default(4).describe('Écart entre les lignes, en points.'),
    intensite: z.number().min(0).max(1).default(0.35),
    scintillement: z.number().min(0).max(1).default(0.15),
  }),
});
