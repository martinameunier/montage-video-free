/** Fiche de l'effet « Coup de tampon ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'tampon',
  nom: 'Coup de tampon',
  description:
    "L'élément arrive en grand et s'écrase à sa taille, avec un petit choc. Pour un verdict, un mot choc, un tampon…",
  genre: 'animation',
  famille: 'entree-sortie',
  usages: ['entree'],
  dureeConseillee: 0.5,
  motsCles: ['impact', 'écraser', 'stamp'],
  reglages: z.object({
    force: z.number().min(1).max(5).default(2.4).describe('Taille au départ (2,4 = 2,4 fois plus grand).'),
    choc: z.number().min(0).max(30).default(6).describe("Inclinaison du choc à l'impact, en degrés."),
  }),
});
