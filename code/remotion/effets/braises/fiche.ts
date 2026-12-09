/** Fiche de l'effet « Braises ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'braises',
  nom: 'Braises',
  description:
    'Étincelles orangées qui montent en tremblotant (feu, colère, magie de flamme).',
  genre: 'calque',
  famille: 'superposition',
  motsCles: ['feu', 'flammes', 'étincelles', 'colère'],
  reglages: z.object({
    nombre: z.number().int().min(5).max(400).default(70),
    couleur: z.string().default('#FF8A2B'),
    vitesse: z.number().min(0).default(140).describe('Vitesse de montée, en points par seconde.'),
    opacite: z.number().min(0).max(1).default(1),
  }),
});
