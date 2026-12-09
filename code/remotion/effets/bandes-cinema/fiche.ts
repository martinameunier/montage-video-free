/** Fiche de l'effet « Bandes cinéma ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'bandes-cinema',
  nom: 'Bandes cinéma',
  description:
    'Bandes noires qui arrivent en haut et en bas, comme au cinéma (moment dramatique, cinématique).',
  genre: 'calque',
  famille: 'superposition',
  motsCles: ['letterbox', 'cinématique', 'drame'],
  reglages: z.object({
    hauteur: z.number().min(0).max(40).default(13).describe('Hauteur de chaque bande, en % de la hauteur de la vidéo.'),
    couleur: z.string().default('#000000'),
    arrivee: z.number().min(0).max(3).default(0.6).describe("Durée d'arrivée des bandes, en secondes."),
  }),
});
