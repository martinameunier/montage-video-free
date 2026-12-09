/** Fiche de l'effet « Pluie ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'pluie',
  nom: 'Pluie',
  description:
    "Pluie qui tombe en biais (tristesse, drame, nuit d'orage).",
  genre: 'calque',
  famille: 'superposition',
  motsCles: ['orage', 'triste', 'drame'],
  reglages: z.object({
    nombre: z.number().int().min(5).max(800).default(220),
    couleur: z.string().default('#AFC8E8'),
    vitesse: z.number().min(0).default(1600).describe('Vitesse de chute, en points par seconde.'),
    inclinaison: z.number().min(-45).max(45).default(12).describe('Inclinaison, en degrés.'),
    opacite: z.number().min(0).max(1).default(0.55),
  }),
});
