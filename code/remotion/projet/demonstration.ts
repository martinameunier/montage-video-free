/**
 * Projet de démonstration d'un effet : un fond, un texte et une image simple sur lesquels
 * l'effet est appliqué. Sert à l'aperçu d'un effet (MCP, interface) et à la planche de tous les effets.
 */
import { trouverFiche } from '../effets/registre.ts';
import type { Format } from './format.ts';
import type { ProjetSaisi } from './schema.ts';

/** Petite image de démonstration (un écusson doré), intégrée pour ne dépendre d'aucun fichier. */
const IMAGE_DEMO =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 100 100">' +
      '<path d="M50 5 L90 20 V50 C90 75 70 90 50 97 C30 90 10 75 10 50 V20 Z" fill="#E8B64C" stroke="#5A3B0A" stroke-width="4"/>' +
      '<text x="50" y="63" font-size="38" text-anchor="middle" font-family="serif" fill="#5A3B0A">★</text></svg>',
  );

/**
 * Construit un projet qui montre l'effet `id` pendant `duree` secondes, dans le format voulu
 * (vertical par défaut). Renvoie null si l'effet n'existe pas.
 */
export const projetDemonstration = (id: string, duree?: number, format?: Partial<Format>): ProjetSaisi | null => {
  const fiche = trouverFiche(id);
  if (!fiche) return null;
  const d = duree ?? Math.max(1, fiche.dureeConseillee ?? 2);
  const titre = (extra: Record<string, unknown> = {}) => ({
    id: 'texte',
    type: 'texte' as const,
    // Le texte de démonstration est le nom de l'effet : on voit tout de suite lequel est montré.
    texte: fiche.nom.toUpperCase(),
    taille: 80,
    graisse: 900,
    italique: true,
    y: 28,
    debut: 0,
    duree: d,
    piste: 2,
    contour: { couleur: '#000000', epaisseur: 5 },
    ...extra,
  });
  const image = (extra: Record<string, unknown> = {}) => ({
    id: 'image', type: 'image' as const, fichier: IMAGE_DEMO, largeur: 340, y: 60, debut: 0, duree: d, piste: 1, ...extra,
  });
  const base: ProjetSaisi = {
    nom: `Démonstration : ${fiche.nom}`,
    duree: d,
    ...(format ? { format: { modele: 'vertical' as const, imagesParSeconde: 30 as const, ...format } } : {}),
    fond: { type: 'degrade', couleurs: ['#2B3B66', '#0B0F1C'], forme: 'radial' },
    elements: [],
  };

  if (fiche.genre === 'animation') {
    const usage = fiche.usages?.[0] ?? 'entree';
    // Entrée : au début ; sortie : en fin d'affichage ; mouvement : en continu. L'animation dure
    // sa durée conseillée (sans dépasser 80 % de la démonstration) : dans une vidéo d'aperçu de
    // quelques secondes, on la voit à sa vraie vitesse, puis le résultat reste affiché.
    const dureeAnimation = Math.min(d * 0.8, fiche.dureeConseillee ?? d * 0.8);
    const effet = usage === 'mouvement' ? { mouvements: [{ effet: id }] } : { [usage]: { effet: id, duree: dureeAnimation } };
    return { ...base, elements: [titre(effet), ...(fiche.texteSeulement ? [] : [image(effet)])] };
  }
  if (fiche.genre === 'filtre') {
    return { ...base, elements: [titre({ filtres: [{ effet: id }] }), image({ filtres: [{ effet: id }] })] };
  }
  // Calques et caméra : l'effet est un élément à part, au-dessus d'un contenu de référence.
  return {
    ...base,
    elements: [titre(), image(), { id: 'effet', type: 'effet', effet: id, debut: 0, duree: d, piste: fiche.famille === 'element' ? 3 : 5, y: fiche.famille === 'element' ? 80 : 50 }],
  };
};

/**
 * Durée de la vidéo d'aperçu d'un effet : au moins 3 s, le temps de voir l'effet à sa vraie
 * vitesse puis son résultat (6 s au plus).
 */
export const dureeVideoDemonstration = (id: string): number => {
  const conseillee = trouverFiche(id)?.dureeConseillee ?? 2;
  return Math.min(6, Math.max(3, Math.round((conseillee + 1.5) * 10) / 10));
};
