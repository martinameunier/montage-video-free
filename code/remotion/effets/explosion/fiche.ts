/** Fiche de l'effet « Explosion graphique ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'explosion',
  nom: 'Explosion graphique',
  description:
    "Éclatement de traits et d'éclats depuis un point (impact, idée soudaine, révélation).",
  genre: 'calque',
  famille: 'element',
  dureeConseillee: 0.8,
  motsCles: ['impact', 'éclat', 'boom'],
  reglages: z.object({
    couleur: z.string().default('#FFD23F'),
    taille: z.number().min(50).max(1500).default(600),
    nombre: z.number().int().min(4).max(60).default(16),
  }),
});
