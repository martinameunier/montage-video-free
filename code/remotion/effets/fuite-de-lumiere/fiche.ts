/** Fiche de l'effet « Fuite de lumière ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'fuite-de-lumiere',
  nom: 'Fuite de lumière',
  description:
    "Taches de lumière chaude qui glissent sur l'image, comme sur une vieille pellicule (souvenir, été, nostalgie).",
  genre: 'calque',
  famille: 'superposition',
  motsCles: ['light leak', 'nostalgie', 'pellicule'],
  reglages: z.object({
    couleur1: z.string().default('#FF8A2B'),
    couleur2: z.string().default('#FF3D7F'),
    vitesse: z.number().min(0).default(1),
    opacite: z.number().min(0).max(1).default(0.45),
  }),
});
