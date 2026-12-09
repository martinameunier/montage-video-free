/** Fiche de l'effet « Barre de progression ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'barre-progression',
  nom: 'Barre de progression',
  description:
    "Barre qui se remplit pendant la durée de l'élément (temps restant, chargement, suspense).",
  genre: 'calque',
  famille: 'element',
  dureeConseillee: 5,
  motsCles: ['temps', 'chargement', 'progression'],
  reglages: z.object({
    couleur: z.string().default('#E8B64C'),
    fond: z.string().default('#FFFFFF33'),
    largeur: z.number().min(50).max(3000).default(900),
    epaisseur: z.number().min(2).max(80).default(16),
  }),
});
