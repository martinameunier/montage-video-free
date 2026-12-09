/** Fiche de l'effet « Étincelles magiques ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'etincelles',
  nom: 'Étincelles magiques',
  description:
    "Petites étoiles qui scintillent et s'élèvent (magie, pouvoir, objet précieux).",
  genre: 'calque',
  famille: 'superposition',
  motsCles: ['magie', 'paillettes', 'scintiller', 'étoiles'],
  reglages: z.object({
    nombre: z.number().int().min(5).max(300).default(60),
    couleur: z.string().default('#FFE08A'),
    vitesse: z.number().min(0).default(50),
    opacite: z.number().min(0).max(1).default(1),
  }),
});
