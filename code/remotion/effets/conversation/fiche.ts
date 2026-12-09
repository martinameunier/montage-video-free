/** Fiche de l'effet « Conversation par messages ». Voir ../types.ts pour le fonctionnement des effets. */
import { z } from 'zod';
import { definirFiche } from '../types.ts';

export const fiche = definirFiche({
  id: 'conversation',
  nom: 'Conversation par messages',
  description:
    'Bulles de messagerie qui apparaissent une par une, à gauche et à droite (dialogue entre personnages façon SMS).',
  genre: 'calque',
  famille: 'element',
  dureeConseillee: 4,
  motsCles: ['sms', 'chat', 'messagerie', 'dialogue'],
  reglages: z.object({
    messages: z
      .array(z.object({ texte: z.string(), cote: z.enum(['gauche', 'droite']).default('gauche') }))
      .default([
        { texte: 'Tu es où ?', cote: 'gauche' },
        { texte: 'Au café, en terrasse.', cote: 'droite' },
        { texte: 'Ne bouge pas. J’arrive.', cote: 'gauche' },
      ]),
    intervalle: z.number().min(0.2).max(10).default(1).describe('Secondes entre deux messages.'),
    couleurGauche: z.string().default('#E9E9EB'),
    couleurDroite: z.string().default('#3B82F6'),
    largeur: z.number().min(300).max(3000).default(900),
  }),
});
