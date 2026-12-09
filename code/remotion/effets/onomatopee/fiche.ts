/** Fiche de l'effet « Onomatopée ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'onomatopee',
  nom: 'Onomatopée',
  description:
    "Mot d'onomatopée façon manga (BOUM !, KRRRAK !) avec contour épais, éclat derrière et apparition en force.",
  genre: 'calque',
  famille: 'element',
  dureeConseillee: 1.2,
  motsCles: ['manga', 'bd', 'boum', 'son', 'impact'],
  reglages: z.object({
    texte: z.string().default('BOUM !'),
    couleur: z.string().default('#FFD23F'),
    contour: z.string().default('#1A1A1A'),
    police: z.string().default('Bangers'),
    taille: z.number().min(20).max(600).default(190),
    inclinaison: z.number().min(-45).max(45).default(-12).describe('Inclinaison, en degrés.'),
    eclat: z.boolean().default(true).describe("Ajoute une explosion en étoile derrière le mot."),
    couleurEclat: z.string().default('#E0412F'),
  }),
});
