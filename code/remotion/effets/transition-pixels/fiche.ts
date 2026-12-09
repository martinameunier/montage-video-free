/** Fiche de l'effet « Transition : pixels ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'transition-pixels',
  nom: 'Transition : pixels',
  description:
    "L'écran se remplit de gros pixels carrés au hasard puis se vide : parfait pour l'univers pixel art.",
  genre: 'calque',
  famille: 'transition',
  dureeConseillee: 1,
  motsCles: ['transition', 'changement de scène', 'pixel art', 'rétro', 'jeu vidéo'],
  reglages: z.object({
    couleur: z.string().default('#000000'),
    taille: z.number().int().min(20).max(270).default(90).describe('Côté d\'un pixel, en points.'),
  }),
});
