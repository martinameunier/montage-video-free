/** Fiche de l'effet « Teinte ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'teinte',
  nom: 'Teinte',
  description:
    "Colore l'élément dans une teinte (bleu « figé dans la glace », rouge « danger », or « souvenir »).",
  genre: 'filtre',
  famille: 'filtre',
  motsCles: ['glace', 'figé', 'couleur', 'tint'],
  reglages: z.object({
    couleur: z.string().default('#7FC8FF').describe('Couleur de la teinte.'),
    force: z.number().min(0).max(1).default(0.8).describe('0 = image intacte, 1 = entièrement teintée.'),
  }),
});
