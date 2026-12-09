/** Fiche de l'effet « Bokeh ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'bokeh',
  nom: 'Bokeh',
  description:
    'Grands ronds lumineux et flous qui dérivent (rêve, nostalgie, ambiance douce).',
  genre: 'calque',
  famille: 'superposition',
  motsCles: ['rêve', 'lumières', 'flou'],
  reglages: z.object({
    nombre: z.number().int().min(3).max(80).default(18),
    couleur: z.string().default('#E8B64C'),
    vitesse: z.number().min(0).default(20),
    opacite: z.number().min(0).max(1).default(0.5),
  }),
});
