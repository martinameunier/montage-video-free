/** Fiche de l'effet « Cercle dessiné à la main ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'cercle-dessine',
  nom: 'Cercle dessiné à la main',
  description:
    "Un cercle tracé au feutre se dessine autour d'un détail (montrer, insister).",
  genre: 'calque',
  famille: 'element',
  dureeConseillee: 2,
  motsCles: ['entourer', 'insister', 'feutre', 'montrer'],
  reglages: z.object({
    couleur: z.string().default('#E0412F'),
    largeur: z.number().min(40).max(3000).default(420),
    hauteur: z.number().min(40).max(3000).default(260),
    epaisseur: z.number().min(2).max(40).default(10),
    duree: z.number().min(0.1).max(5).default(0.6).describe('Durée du tracé, en secondes.'),
  }),
});
