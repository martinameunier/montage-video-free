/**
 * Tri des annonces reçues du serveur (voir serveur/annonces.ts) : que doit recharger cet
 * onglet de l'éditeur ?
 */
import type { Annonce } from '../../../serveur/annonces.ts';

/**
 * Renvoie ce qu'il faut recharger : le projet ouvert (`id`) s'il a été enregistré par un autre
 * que cet onglet (`auteur`), la liste des médias après un import, sinon rien.
 */
export const aRecharger = (annonce: Annonce, id: string, auteur: string): 'projet' | 'medias' | null => {
  if (annonce.type === 'medias') return 'medias';
  if (annonce.type === 'projet' && annonce.id === id && annonce.auteur !== auteur) return 'projet';
  return null;
};
