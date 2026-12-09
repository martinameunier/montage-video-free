/** Fiche de l'effet « Notification de téléphone ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'notification',
  nom: 'Notification de téléphone',
  description:
    'Bannière de notification qui descend du haut comme sur un téléphone (message mystérieux, alerte).',
  genre: 'calque',
  famille: 'element',
  dureeConseillee: 3,
  motsCles: ['téléphone', 'message', 'alerte', 'sms'],
  reglages: z.object({
    application: z.string().default('Messages'),
    titre: z.string().default('Numéro inconnu'),
    texte: z.string().default('Vous avez un nouveau message.'),
    couleurIcone: z.string().default('#4CC38A'),
    largeur: z.number().min(400).max(3000).default(960),
  }),
});
