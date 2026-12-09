/** Fiche de l'effet « Pop ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'pop',
  nom: 'Pop',
  description:
    "Apparition avec un rebond, comme si l'élément surgissait. Parfait pour les accroches et les questions.",
  genre: 'animation',
  famille: 'entree-sortie',
  usages: ['entree', 'sortie'],
  dureeConseillee: 0.5,
  motsCles: ['rebond', 'surgir', 'zoom'],
  reglages: z.object({
    rebond: z.number().min(0).max(1).default(0.5).describe('Force du rebond : 0 = aucun, 1 = très élastique.'),
    departEchelle: z.number().min(0).max(1).default(0).describe('Taille de départ (0 = invisible, 0,5 = moitié).'),
  }),
});
