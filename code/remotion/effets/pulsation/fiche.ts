/** Fiche de l'effet « Pulsation ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'pulsation',
  nom: 'Pulsation',
  description:
    "L'élément grossit et rétrécit en rythme. Attire l'œil sur un bouton ou un mot.",
  genre: 'animation',
  famille: 'mouvement',
  usages: ['mouvement'],
  motsCles: ['battre', 'attirer'],
  reglages: z.object({
    amplitude: z.number().min(0).max(1).default(0.06).describe('Variation de taille (0,06 = ±6 %).'),
    periode: z.number().positive().default(1).describe("Durée d'une pulsation, en secondes."),
  }),
});
