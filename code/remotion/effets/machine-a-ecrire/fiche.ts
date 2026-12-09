/** Fiche de l'effet « Machine à écrire ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'machine-a-ecrire',
  nom: 'Machine à écrire',
  description:
    "Le texte s'écrit lettre par lettre. Idéal pour les citations et les dialogues.",
  genre: 'animation',
  famille: 'texte',
  usages: ['entree', 'sortie'],
  texteSeulement: true,
  dureeConseillee: 2,
  motsCles: ['typewriter', 'écrire', 'citation'],
  reglages: z.object({
  }),
});
