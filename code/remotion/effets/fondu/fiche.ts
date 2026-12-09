/** Fiche de l'effet « Fondu ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'fondu',
  nom: 'Fondu',
  description:
    "Apparition ou disparition progressive. L'animation la plus discrète, idéale pour la narration.",
  genre: 'animation',
  famille: 'entree-sortie',
  usages: ['entree', 'sortie'],
  dureeConseillee: 0.5,
  motsCles: ['fade', 'opacité'],
  reglages: z.object({
  }),
});
