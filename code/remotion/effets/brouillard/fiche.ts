/** Fiche de l'effet « Brouillard ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'brouillard',
  nom: 'Brouillard',
  description:
    'Brume qui dérive lentement (mystère, forêt, lieu hanté, rêve).',
  genre: 'calque',
  famille: 'superposition',
  motsCles: ['brume', 'mystère', 'hanté', 'fumée'],
  reglages: z.object({
    couleur: z.string().default('#C8D2E0'),
    densite: z.number().min(0).max(1).default(0.5),
    vitesse: z.number().default(20).describe('Dérive horizontale, en points par seconde.'),
  }),
});
