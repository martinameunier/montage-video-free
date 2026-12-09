/** Fiche de l'effet « Réglage des couleurs ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'couleurs',
  nom: 'Réglage des couleurs',
  description:
    "Contraste, saturation, luminosité et teinte : pour harmoniser une image avec l'ambiance.",
  genre: 'filtre',
  famille: 'filtre',
  motsCles: ['contraste', 'saturation', 'étalonnage'],
  reglages: z.object({
    luminosite: z.number().min(0).max(3).default(1),
    contraste: z.number().min(0).max(3).default(1.1),
    saturation: z.number().min(0).max(4).default(1.2),
    teinte: z.number().min(-180).max(180).default(0).describe('Rotation des couleurs, en degrés.'),
  }),
});
