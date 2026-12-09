/** Fiche de l'effet « Étiquette « Contenu généré par IA » ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'etiquette-ia',
  nom: 'Étiquette « Contenu généré par IA »',
  description:
    'Petite étiquette discrète à afficher quand une image générée par IA apparaît (exigence des réseaux sociaux).',
  genre: 'calque',
  famille: 'element',
  motsCles: ['ia', 'mention', 'légal'],
  reglages: z.object({
    texte: z.string().default('Contenu généré par IA'),
    taille: z.number().min(12).max(60).default(28),
  }),
});
