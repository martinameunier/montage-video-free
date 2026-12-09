/** Fiche de l'effet « Rayons lumineux ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'rayons-lumineux',
  nom: 'Rayons lumineux',
  description:
    'Rayons de lumière qui tournent lentement derrière un élément (révélation, objet sacré, titre).',
  genre: 'calque',
  famille: 'superposition',
  motsCles: ['lumière', 'divin', 'gloire', 'rayons'],
  reglages: z.object({
    couleur: z.string().default('#E8B64C'),
    nombre: z.number().int().min(4).max(60).default(18),
    vitesse: z.number().default(8).describe('Degrés par seconde.'),
    centreX: z.number().min(0).max(100).default(50).describe('Centre, en % de la largeur.'),
    centreY: z.number().min(0).max(100).default(50).describe('Centre, en % de la hauteur.'),
    opacite: z.number().min(0).max(1).default(0.35),
  }),
});
