/** Fiche de l'effet « Traits de vitesse ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'traits-de-vitesse',
  nom: 'Traits de vitesse',
  description:
    'Traits façon manga qui partent du centre vers les bords : action, choc, révélation.',
  genre: 'calque',
  famille: 'superposition',
  dureeConseillee: 1,
  motsCles: ['manga', 'action', 'speed lines', 'focus'],
  reglages: z.object({
    couleur: z.string().default('#4FA3FF'),
    nombre: z.number().int().min(8).max(200).default(56).describe('Nombre de traits.'),
    epaisseur: z.number().min(1).max(60).default(10).describe('Épaisseur maximale des traits, en points.'),
    rayonInterieur: z.number().min(0).max(1000).default(380).describe('Taille du cercle vide au centre, en points.'),
    vitesse: z.number().min(0).default(6).describe('Vitesse de resserrement, en points par image.'),
    centreX: z.number().min(0).max(100).default(50).describe('Centre, en % de la largeur.'),
    centreY: z.number().min(0).max(100).default(50).describe('Centre, en % de la hauteur.'),
    opacite: z.number().min(0).max(1).default(0.9),
  }),
});
