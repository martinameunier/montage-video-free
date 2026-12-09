/** Fiche de l'effet « Photo Polaroid ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'cadre-polaroid',
  nom: 'Photo Polaroid',
  description:
    'Une image de la bibliothèque dans un cadre de photo instantanée, avec une légende manuscrite.',
  genre: 'calque',
  famille: 'element',
  dureeConseillee: 3,
  motsCles: ['photo', 'souvenir', 'cadre'],
  reglages: z.object({
    fichier: z.string().default('').describe('Image du dossier de travail, par exemple "medias/images/photo.png".'),
    legende: z.string().default('Souvenir'),
    largeur: z.number().min(200).max(3000).default(640),
    inclinaison: z.number().min(-30).max(30).default(5),
  }),
});
