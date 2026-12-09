/** Fiche de l'effet « Écran partagé ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'ecran-partage',
  nom: 'Écran partagé',
  description:
    "Deux images côte à côte (ou l'une au-dessus de l'autre) avec une séparation et un libellé chacune. Pour comparer ou opposer.",
  genre: 'calque',
  famille: 'superposition',
  dureeConseillee: 3,
  motsCles: ['split', 'comparer', 'versus', 'duel'],
  reglages: z.object({
    fichier1: z.string().default(''),
    libelle1: z.string().default('Avant'),
    couleur1: z.string().default('#4FA3FF'),
    fichier2: z.string().default(''),
    libelle2: z.string().default('Après'),
    couleur2: z.string().default('#FF7A3D'),
    sens: z.enum(['auto', 'horizontal', 'vertical']).default('auto').describe('vertical = une image en haut, une en bas ; horizontal = côte à côte ; auto = selon le format.'),
  }),
});
