/** Fiche de l'effet « Transition : iris ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'transition-iris',
  nom: 'Transition : iris',
  description:
    "Un cercle de couleur se referme sur un point puis se rouvre (fermeture à l'iris des vieux films et des jeux).",
  genre: 'calque',
  famille: 'transition',
  dureeConseillee: 1.2,
  motsCles: ['transition', 'changement de scène', 'cercle', 'rond', 'jeu vidéo'],
  reglages: z.object({
    couleur: z.string().default('#1E5BFF'),
    x: z.number().min(0).max(100).default(50).describe('Centre du cercle, en % de la largeur.'),
    y: z.number().min(0).max(100).default(50).describe('Centre du cercle, en % de la hauteur.'),
    bordure: z.string().default('#FFFFFF').describe('Couleur du liseré autour du cercle.'),
    epaisseurBordure: z.number().min(0).max(60).default(14),
  }),
});
