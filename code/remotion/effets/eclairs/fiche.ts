/** Fiche de l'effet « Éclairs ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'eclairs',
  nom: 'Éclairs',
  description:
    "Éclairs qui zèbrent l'écran avec un flash (orage, colère divine, pouvoir électrique).",
  genre: 'calque',
  famille: 'superposition',
  dureeConseillee: 1.5,
  motsCles: ['orage', 'électricité', 'foudre'],
  reglages: z.object({
    couleur: z.string().default('#CFE6FF'),
    nombre: z.number().int().min(1).max(6).default(2).describe("Nombre d'éclairs pendant l'effet."),
    epaisseur: z.number().min(1).max(20).default(5),
  }),
});
