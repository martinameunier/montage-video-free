/** Fiche de l'effet « Transition : glitch ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'transition-glitch',
  nom: 'Transition : glitch',
  description:
    'Bandes numériques déchirées et couleurs décalées qui masquent le changement de scène.',
  genre: 'calque',
  famille: 'transition',
  dureeConseillee: 0.8,
  motsCles: ['transition', 'changement de scène', 'numérique', 'bug', 'cyber'],
  reglages: z.object({
    couleurs: z.array(z.string()).default(['#FF2E63', '#08D9D6', '#FFFFFF', '#000000']),
    densite: z.number().int().min(4).max(60).default(24).describe('Nombre de bandes.'),
  }),
});
