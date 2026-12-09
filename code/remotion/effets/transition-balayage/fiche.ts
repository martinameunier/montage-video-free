/** Fiche de l'effet « Transition : balayage ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'transition-balayage',
  nom: 'Transition : balayage',
  description:
    "Un aplat de couleur traverse l'écran et emporte la scène dans une direction.",
  genre: 'calque',
  famille: 'transition',
  dureeConseillee: 1,
  motsCles: ['transition', 'changement de scène', 'glissement', 'volet'],
  reglages: z.object({
    couleur: z.string().default('#FFD23F'),
    direction: z.enum(['gauche', 'droite', 'haut', 'bas']).default('gauche').describe("Sens du balayage."),
    bandes: z.number().int().min(1).max(4).default(2).describe("Nombre de bandes colorées décalées."),
    couleur2: z.string().default('#1A1A1A'),
  }),
});
