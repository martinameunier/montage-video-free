/** Fiche de l'effet « Carte papier ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'carte-papier',
  nom: 'Carte papier',
  description:
    "Carte de papier inclinée avec un titre et un texte (note, indice, lettre, résultat). Elle glisse et se pose.",
  genre: 'calque',
  famille: 'element',
  dureeConseillee: 3,
  motsCles: ['preuve', 'dossier', 'document', 'lettre', 'examen'],
  reglages: z.object({
    titre: z.string().default('NOTE N° 1'),
    texte: z.string().default('Votre texte ici.'),
    couleurPapier: z.string().default('#F3E7C9'),
    couleurTexte: z.string().default('#2A2118'),
    couleurTitre: z.string().default('#8B1E1E'),
    largeur: z.number().min(200).max(3000).default(720),
    inclinaison: z.number().min(-30).max(30).default(-4),
    policeTitre: z.string().default('Special Elite'),
    policeTexte: z.string().default('Courier Prime'),
  }),
});
