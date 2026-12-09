/** Fiche de l'effet « Fiche personnage ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'fiche-personnage',
  nom: 'Fiche personnage',
  description:
    "Carte de présentation d'un personnage : nom en couleur, âge et trois traits. Pour les quiz et les présentations.",
  genre: 'calque',
  famille: 'element',
  dureeConseillee: 4,
  motsCles: ['personnage', 'présentation', 'quiz', 'profil'],
  reglages: z.object({
    nom: z.string().default('Personnage'),
    couleurNom: z.string().default('#4FA3FF'),
    sousTitre: z.string().default('16 ans'),
    traits: z.array(z.string()).max(6).default(['Courageux', 'Curieux', 'Têtu']),
    fond: z.string().default('#0B0F1CE6'),
    largeur: z.number().min(300).max(3000).default(760),
  }),
});
