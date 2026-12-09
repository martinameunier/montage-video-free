/** Fiche de l'effet « Bulle de dialogue ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'bulle-dialogue',
  nom: 'Bulle de dialogue',
  description:
    'Bulle de bande dessinée avec sa pointe (parole, pensée ou cri).',
  genre: 'calque',
  famille: 'element',
  dureeConseillee: 3,
  motsCles: ['bd', 'parole', 'dialogue', 'pensée'],
  reglages: z.object({
    texte: z.string().default('Salut !'),
    forme: z.enum(['parole', 'pensee', 'cri']).default('parole'),
    pointe: z.enum(['bas-gauche', 'bas-droite', 'haut-gauche', 'haut-droite']).default('bas-gauche'),
    couleurFond: z.string().default('#FFFFFF'),
    couleurTexte: z.string().default('#111111'),
    police: z.string().default('Patrick Hand'),
    taille: z.number().min(16).max(200).default(56),
    largeurMax: z.number().min(200).max(3000).default(700),
  }),
});
