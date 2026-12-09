/** Fiche de l'effet « Zoom de caméra ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'zoom-camera',
  nom: 'Zoom de caméra',
  description:
    'La caméra zoome brusquement (ou doucement) sur un point de la scène. Pour souligner une révélation.',
  genre: 'camera',
  famille: 'camera',
  dureeConseillee: 1.5,
  motsCles: ['punch', 'focus', 'révélation'],
  reglages: z.object({
    zoom: z.number().min(0.2).max(5).default(1.3).describe('Zoom atteint (1,3 = +30 %).'),
    x: z.number().min(0).max(100).default(50).describe('Point visé, horizontal, en % de la largeur.'),
    y: z.number().min(0).max(100).default(50).describe('Point visé, vertical, en % de la hauteur.'),
    montee: z.number().min(0).max(1).default(0.25).describe("Part de la durée pour atteindre le zoom (0 = immédiat)."),
  }),
});
