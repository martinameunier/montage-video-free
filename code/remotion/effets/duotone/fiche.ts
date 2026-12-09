/** Fiche de l'effet « Duotone ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'duotone',
  nom: 'Duotone',
  description:
    "Transforme l'image en deux couleurs (ombres et lumières). Look affiche, très graphique.",
  genre: 'filtre',
  famille: 'filtre',
  motsCles: ['affiche', 'deux couleurs'],
  reglages: z.object({
    sombre: z.string().default('#1B1340').describe('Couleur des ombres.'),
    clair: z.string().default('#E8B64C').describe('Couleur des lumières.'),
  }),
});
