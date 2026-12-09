/** Fiche de l'effet « Zoom ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'zoom',
  nom: 'Zoom',
  description:
    "L'élément grandit (ou rétrécit) en apparaissant. Plus doux que le pop.",
  genre: 'animation',
  famille: 'entree-sortie',
  usages: ['entree', 'sortie'],
  dureeConseillee: 0.6,
  motsCles: ['agrandir'],
  reglages: z.object({
    depart: z.number().min(0).max(5).default(0.6).describe("Taille au départ : 0,6 = plus petit, 1,5 = plus grand (zoom arrière)."),
    fondu: z.boolean().default(true).describe("Ajoute un fondu pendant le zoom."),
  }),
});
