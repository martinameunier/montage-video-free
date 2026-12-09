/** Fiche de l'effet « Texte barré ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'barre',
  nom: 'Texte barré',
  description:
    'Un trait vient barrer le texte, comme une correction. Pour « ce que tu crois… » / la vraie réponse.',
  genre: 'animation',
  famille: 'texte',
  usages: ['entree'],
  texteSeulement: true,
  dureeConseillee: 0.5,
  motsCles: ['rayer', 'correction'],
  reglages: z.object({
    couleur: z.string().default('#E0412F').describe('Couleur du trait.'),
    epaisseur: z.number().min(1).max(40).default(10).describe('Épaisseur du trait, en points.'),
  }),
});
