/** Fiche de l'effet « Sous-titres karaoké ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'sous-titres-karaoke',
  nom: 'Sous-titres karaoké',
  description:
    "Phrase dont les mots s'allument un à un au rythme de la lecture (sous-titres de voix off).",
  genre: 'calque',
  famille: 'element',
  dureeConseillee: 4,
  motsCles: ['sous-titres', 'voix off', 'karaoké', 'captions'],
  reglages: z.object({
    texte: z.string().default('Chaque mot s’allume au bon moment.'),
    couleur: z.string().default('#FFFFFF'),
    couleurActive: z.string().default('#E8B64C'),
    motsParSeconde: z.number().min(0.5).max(10).default(2.5),
    taille: z.number().min(20).max(200).default(72),
    largeurMax: z.number().min(200).max(3000).default(900),
  }),
});
