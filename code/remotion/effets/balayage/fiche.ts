/** Fiche de l'effet « Balayage ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'balayage',
  nom: 'Balayage',
  description:
    "L'élément se dévoile progressivement, comme un rideau qui glisse.",
  genre: 'animation',
  famille: 'entree-sortie',
  usages: ['entree', 'sortie'],
  dureeConseillee: 0.6,
  motsCles: ['wipe', 'dévoiler', 'révéler'],
  reglages: z.object({
    direction: z.enum(['gauche', 'droite', 'haut', 'bas']).default('gauche').describe('Côté où commence le dévoilement.'),
  }),
});
