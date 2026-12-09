/** Fiche de l'effet « Appel à commenter ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'appel-commentaire',
  nom: 'Appel à commenter',
  description:
    'Pastille « Réponds en commentaire » avec une icône de bulle, qui apparaît et pulse doucement.',
  genre: 'calque',
  famille: 'element',
  dureeConseillee: 3,
  motsCles: ['commentaire', 'engagement', 'question', 'appel à l’action'],
  reglages: z.object({
    texte: z.string().default('Réponds en commentaire'),
    couleur: z.string().default('#E8B64C'),
    couleurTexte: z.string().default('#1A1405'),
    taille: z.number().min(16).max(120).default(50),
  }),
});
