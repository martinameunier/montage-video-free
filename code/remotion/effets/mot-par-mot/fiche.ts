/** Fiche de l'effet « Mot par mot ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'mot-par-mot',
  nom: 'Mot par mot',
  description:
    "Le texte apparaît mot par mot, au rythme d'une voix. Bon pour les accroches lues.",
  genre: 'animation',
  famille: 'texte',
  usages: ['entree', 'sortie'],
  texteSeulement: true,
  dureeConseillee: 1.5,
  motsCles: ['mots', 'karaoké'],
  reglages: z.object({
  }),
});
