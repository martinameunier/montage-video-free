/** Fiche de l'effet « Clignotement ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'clignotement',
  nom: 'Clignotement',
  description:
    "L'élément clignote régulièrement. Pour un avertissement ou une flèche « regarde ici ».",
  genre: 'animation',
  famille: 'mouvement',
  usages: ['mouvement'],
  motsCles: ['clignoter', 'alerte'],
  reglages: z.object({
    periode: z.number().positive().default(0.8).describe("Durée d'un cycle allumé-éteint, en secondes."),
    minimum: z.number().min(0).max(1).default(0.2).describe('Opacité au plus bas.'),
  }),
});
