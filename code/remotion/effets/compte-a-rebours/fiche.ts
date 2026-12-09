/** Fiche de l'effet « Compte à rebours ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'compte-a-rebours',
  nom: 'Compte à rebours',
  description:
    'Chiffres qui défilent (3, 2, 1…) avec un pop à chaque seconde. Pour un suspense ou un défi.',
  genre: 'calque',
  famille: 'element',
  dureeConseillee: 4,
  motsCles: ['décompte', 'suspense', 'défi', 'timer'],
  reglages: z.object({
    depart: z.number().int().min(1).max(60).default(3),
    fin: z.string().default('GO !').describe('Texte affiché après zéro (vide pour rien).'),
    couleur: z.string().default('#E8B64C'),
    taille: z.number().min(40).max(800).default(360),
    police: z.string().default('Montserrat'),
  }),
});
