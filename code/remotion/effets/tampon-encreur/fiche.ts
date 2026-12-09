/** Fiche de l'effet « Tampon encreur ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'tampon-encreur',
  nom: 'Tampon encreur',
  description:
    "Tampon encadré qui s'écrase sur l'écran (« CONFIDENTIEL », « VALIDÉ », « URGENT »), avec texture d'encre.",
  genre: 'calque',
  famille: 'element',
  dureeConseillee: 1.5,
  motsCles: ['stamp', 'verdict', 'officiel', 'confidentiel'],
  reglages: z.object({
    texte: z.string().default('CONFIDENTIEL'),
    couleur: z.string().default('#E0412F'),
    police: z.string().default('Bangers'),
    taille: z.number().min(20).max(400).default(120),
    inclinaison: z.number().min(-45).max(45).default(-10),
    epaisseurCadre: z.number().min(0).max(40).default(10),
  }),
});
