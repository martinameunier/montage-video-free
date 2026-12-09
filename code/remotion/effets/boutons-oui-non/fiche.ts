/** Fiche de l'effet « Boutons OUI / NON ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'boutons-oui-non',
  nom: 'Boutons OUI / NON',
  description:
    "Deux boutons de choix façon sondage, avec un choix qui peut s'allumer à un moment donné. Pour « TU LE CONDAMNES ? ».",
  genre: 'calque',
  famille: 'element',
  dureeConseillee: 3,
  motsCles: ['choix', 'sondage', 'vote', 'question', 'interactif'],
  reglages: z.object({
    gauche: z.string().default('OUI'),
    droite: z.string().default('NON'),
    couleurGauche: z.string().default('#4CC38A'),
    couleurDroite: z.string().default('#E0412F'),
    choix: z.enum(['aucun', 'gauche', 'droite']).default('aucun').describe('Bouton qui s’allume.'),
    momentChoix: z.number().min(0).default(1.5).describe("Moment où le choix s'allume, en secondes après l'apparition."),
    police: z.string().default('Montserrat'),
    taille: z.number().min(20).max(200).default(72),
  }),
});
