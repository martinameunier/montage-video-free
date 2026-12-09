/** Fiche de l'effet « Sondage ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'sondage',
  nom: 'Sondage',
  description:
    "Deux options avec des barres qui se remplissent jusqu'à leur pourcentage (résultats d'un vote, « 73 % ont choisi… »).",
  genre: 'calque',
  famille: 'element',
  dureeConseillee: 3,
  motsCles: ['vote', 'résultat', 'pourcentage', 'statistiques'],
  reglages: z.object({
    question: z.string().default('Qui a raison ?'),
    option1: z.string().default('Option A'),
    pourcentage1: z.number().min(0).max(100).default(64),
    couleur1: z.string().default('#4FA3FF'),
    option2: z.string().default('Option B'),
    pourcentage2: z.number().min(0).max(100).default(36),
    couleur2: z.string().default('#FF7A3D'),
    largeur: z.number().min(300).max(3000).default(820),
  }),
});
