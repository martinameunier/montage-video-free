/** Fiche de l'effet « Transition : vitesse ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'transition-vitesse',
  nom: 'Transition : vitesse',
  description:
    "Traits de vitesse qui convergent vers le centre et voile de couleur : à combiner avec l'effet caméra « Zoom caméra ».",
  genre: 'calque',
  famille: 'transition',
  dureeConseillee: 0.7,
  motsCles: ['transition', 'changement de scène', 'vitesse', 'zoom'],
  reglages: z.object({
    couleur: z.string().default('#FFFFFF'),
    rayons: z.number().int().min(0).max(80).default(40).describe('Nombre de traits radiaux de vitesse.'),
  }),
});
