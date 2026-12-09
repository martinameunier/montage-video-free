/** Fiche de l'effet « Allumage néon ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'neon',
  nom: 'Allumage néon',
  description:
    "L'élément s'allume en clignotant comme un tube néon. À combiner avec le filtre lueur.",
  genre: 'animation',
  famille: 'entree-sortie',
  usages: ['entree', 'sortie'],
  dureeConseillee: 0.8,
  motsCles: ['clignoter', 'lumière'],
  reglages: z.object({
  }),
});
