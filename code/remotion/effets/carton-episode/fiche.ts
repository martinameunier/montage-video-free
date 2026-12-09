/** Fiche de l'effet « Carton d’épisode ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'carton-episode',
  nom: 'Carton d’épisode',
  description:
    "Carton de titre d'épisode (« Épisode 5 · samedi 5 décembre ») avec lignes qui s'étirent.",
  genre: 'calque',
  famille: 'element',
  dureeConseillee: 3,
  motsCles: ['épisode', 'titre', 'chapitre', 'date'],
  reglages: z.object({
    surTitre: z.string().default('ÉPISODE 1'),
    titre: z.string().default('Titre de l’épisode'),
    date: z.string().default('').describe('Date ou sous-titre facultatif (vide = rien).'),
    couleur: z.string().default('#E8B64C'),
  }),
});
