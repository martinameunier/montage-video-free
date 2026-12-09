/** Fiche de l'effet « Transition : fondu au noir ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'transition-fondu-noir',
  nom: 'Transition : fondu au noir',
  description:
    "L'écran passe au noir (ou à une autre couleur) puis revient : placez le changement d'image au milieu.",
  genre: 'calque',
  famille: 'transition',
  dureeConseillee: 1,
  motsCles: ['transition', 'changement de scène', 'noir', 'fondu'],
  reglages: z.object({
    couleur: z.string().default('#000000'),
  }),
});
