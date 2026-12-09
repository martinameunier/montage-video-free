/** Fiche de l'effet « Boîte de dialogue de jeu ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'boite-dialogue-jeu',
  nom: 'Boîte de dialogue de jeu',
  description:
    "Boîte de dialogue de jeu vidéo rétro : nom du personnage, texte qui s'écrit et flèche qui clignote. Pour les cinématiques du jeu.",
  genre: 'calque',
  famille: 'element',
  dureeConseillee: 4,
  motsCles: ['jeu vidéo', 'rpg', 'pixel', 'cinématique', 'dialogue'],
  reglages: z.object({
    nom: z.string().default('Héros'),
    texte: z.string().default('Il faut partir avant la nuit…'),
    couleurNom: z.string().default('#E8B64C'),
    vitesse: z.number().min(1).max(100).default(28).describe('Lettres par seconde.'),
    police: z.string().default('Press Start 2P'),
    taille: z.number().min(12).max(80).default(34),
    largeur: z.number().min(300).max(3000).default(960),
  }),
});
