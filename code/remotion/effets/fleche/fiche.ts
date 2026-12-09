/** Fiche de l'effet « Flèche ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'fleche',
  nom: 'Flèche',
  description:
    'Flèche qui pointe vers quelque chose en rebondissant (« regarde ici », bouton, détail).',
  genre: 'calque',
  famille: 'element',
  dureeConseillee: 3,
  motsCles: ['pointer', 'indiquer', 'regarde'],
  reglages: z.object({
    direction: z.enum(['haut', 'bas', 'gauche', 'droite']).default('bas').describe('Sens où pointe la flèche.'),
    couleur: z.string().default('#E8B64C'),
    taille: z.number().min(20).max(600).default(160),
    amplitude: z.number().min(0).max(200).default(30).describe('Amplitude du rebond, en points.'),
  }),
});
