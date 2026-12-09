/** Fiche de l'effet « Projecteur ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'projecteur',
  nom: 'Projecteur',
  description:
    "Tout s'assombrit sauf un cercle de lumière autour d'un point (désigner quelqu'un, suspense).",
  genre: 'calque',
  famille: 'superposition',
  motsCles: ['spotlight', 'focus', 'désigner', 'suspense'],
  reglages: z.object({
    x: z.number().min(0).max(100).default(50).describe('Centre du cercle, en % de la largeur.'),
    y: z.number().min(0).max(100).default(50).describe('Centre du cercle, en % de la hauteur.'),
    rayon: z.number().min(10).default(320).describe('Rayon du cercle éclairé, en points.'),
    obscurite: z.number().min(0).max(1).default(0.8),
    arrivee: z.number().min(0).max(3).default(0.5).describe('Durée de resserrement du cercle, en secondes.'),
  }),
});
