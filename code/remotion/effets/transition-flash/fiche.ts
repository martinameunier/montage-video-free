/** Fiche de l'effet « Transition : flash blanc ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'transition-flash',
  nom: 'Transition : flash blanc',
  description:
    'Éclair blanc qui aveugle puis révèle la scène suivante : idéal pour un retournement ou un souvenir.',
  genre: 'calque',
  famille: 'transition',
  dureeConseillee: 0.8,
  motsCles: ['transition', 'changement de scène', 'éclair', 'souvenir'],
  reglages: z.object({
    couleur: z.string().default('#FFFFFF'),
  }),
});
