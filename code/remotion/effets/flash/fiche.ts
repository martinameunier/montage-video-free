/** Fiche de l'effet « Flash ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'flash',
  nom: 'Flash',
  description:
    "Éclair de lumière plein écran qui s'éteint aussitôt : impact, photo, révélation.",
  genre: 'calque',
  famille: 'superposition',
  dureeConseillee: 0.4,
  motsCles: ['blanc', 'impact', 'lumière'],
  reglages: z.object({
    couleur: z.string().default('#FFFFFF'),
    intensite: z.number().min(0).max(1).default(1),
  }),
});
