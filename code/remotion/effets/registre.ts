/**
 * Accès aux fiches d'effets : recherche, réglages complets, description pour le MCP.
 * Sans JSX : utilisé par le serveur, le MCP, le moteur et les tests.
 */
import { z } from 'zod';
import { FICHES } from './registre-fiches.ts';
import { LIBELLES_FAMILLES, type Fiche } from './types.ts';

/** Toutes les fiches, indexées par identifiant. */
const PAR_ID = new Map<string, Fiche>(FICHES.map((f) => [f.id, f as unknown as Fiche]));

/** Liste des fiches (éventuellement d'une famille). */
export const listerFiches = (famille?: string): Fiche[] =>
  [...PAR_ID.values()].filter((f) => !famille || f.famille === famille);

/** Renvoie la fiche d'un effet, ou undefined s'il n'existe pas. */
export const trouverFiche = (id: string): Fiche | undefined => PAR_ID.get(id);

/**
 * Complète les réglages d'un effet avec ses valeurs par défaut.
 * Lève une erreur lisible si l'effet est inconnu ou si un réglage est invalide.
 */
export const reglagesComplets = (id: string, reglages: unknown = {}): Record<string, unknown> => {
  const fiche = trouverFiche(id);
  if (!fiche) throw new Error(`Effet inconnu : « ${id} ».`);
  const resultat = fiche.reglages.safeParse(reglages ?? {});
  if (!resultat.success) {
    const details = resultat.error.issues.map((i) => `${i.path.join('.') || 'réglages'} : ${i.message}`).join(' ; ');
    throw new Error(`Réglages invalides pour « ${id} » : ${details}`);
  }
  return resultat.data as Record<string, unknown>;
};

/** Description d'un effet pour l'interface et le MCP (réglages en JSON Schema). */
export const decrireEffet = (fiche: Fiche) => ({
  id: fiche.id,
  nom: fiche.nom,
  description: fiche.description,
  genre: fiche.genre,
  famille: fiche.famille,
  libelleFamille: LIBELLES_FAMILLES[fiche.famille],
  usages: fiche.usages,
  texteSeulement: fiche.texteSeulement ?? false,
  dureeConseillee: fiche.dureeConseillee,
  motsCles: fiche.motsCles ?? [],
  reglages: z.toJSONSchema(fiche.reglages, { io: 'input' }),
});

/** Où chaque genre d'effet peut être utilisé dans un projet, pour les messages d'erreur. */
const EMPLACEMENTS: Record<string, string> = {
  entree: 'animation (entrée)',
  sortie: 'animation (sortie)',
  mouvements: 'animation (mouvement)',
  filtres: 'filtre',
  calque: 'calque',
  camera: 'caméra',
};

/**
 * Vérifie qu'un effet existe, qu'il est utilisé au bon endroit et que ses réglages sont valides.
 * Renvoie un message d'erreur, ou null si tout va bien.
 */
export const verifierUtilisation = (
  id: string,
  emplacement: 'entree' | 'sortie' | 'mouvements' | 'filtres' | 'calque',
  reglages: unknown,
  typeElement: string,
): string | null => {
  const fiche = trouverFiche(id);
  if (!fiche) return `Effet inconnu : « ${id} ». Utilise lister_effets pour voir les effets disponibles.`;
  const attendu =
    emplacement === 'filtres' ? ['filtre'] : emplacement === 'calque' ? ['calque', 'camera'] : ['animation'];
  if (!attendu.includes(fiche.genre)) {
    return `« ${id} » est un effet de genre ${fiche.genre} : il ne peut pas être utilisé comme ${EMPLACEMENTS[emplacement]}.`;
  }
  if (fiche.genre === 'animation') {
    const usage = emplacement === 'mouvements' ? 'mouvement' : emplacement;
    if (fiche.usages && !fiche.usages.includes(usage as 'entree')) {
      return `« ${id} » ne peut pas être utilisé comme ${EMPLACEMENTS[emplacement]} (usages possibles : ${fiche.usages.join(', ')}).`;
    }
    if (fiche.texteSeulement && typeElement !== 'texte') return `« ${id} » ne s'applique qu'à un élément texte.`;
  }
  try {
    reglagesComplets(id, reglages);
  } catch (e) {
    return (e as Error).message;
  }
  return null;
};
