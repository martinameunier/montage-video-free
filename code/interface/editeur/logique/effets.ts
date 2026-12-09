/**
 * Quels effets proposer à quel endroit (entrée, sortie, mouvement, filtre, calque).
 * Mêmes règles que la vérification du serveur (verifierUtilisation), pour ne proposer que des
 * choix valides. Fonctions pures, testées unitairement.
 */
import { z } from 'zod';
import { listerFiches, trouverFiche, verifierUtilisation } from '../../../remotion/effets/registre.ts';
import { LIBELLES_FAMILLES, type Fiche } from '../../../remotion/effets/types.ts';
import { champsDepuisSchema, type Champ, type SchemaJson } from './formulaire.ts';

export type Emplacement = 'entree' | 'sortie' | 'mouvements' | 'filtres' | 'calque';

/** Effets utilisables à cet emplacement pour ce type d'élément, triés par nom. */
export const effetsPour = (emplacement: Emplacement, typeElement: string): Fiche[] =>
  listerFiches()
    .filter((f) => verifierUtilisation(f.id, emplacement, {}, typeElement) === null)
    .sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));

/** Effets à poser comme éléments (superpositions, éléments graphiques, transitions, caméra), par famille. */
export const effetsParFamille = (recherche = ''): { famille: string; libelle: string; effets: Fiche[] }[] => {
  const mot = recherche.trim().toLowerCase();
  const correspond = (f: Fiche) => !mot || [f.nom, f.id, f.description, ...(f.motsCles ?? [])].some((t) => t.toLowerCase().includes(mot));
  return (['superposition', 'element', 'transition', 'camera'] as const)
    .map((famille) => ({
      famille,
      libelle: LIBELLES_FAMILLES[famille],
      effets: listerFiches(famille).filter(correspond).sort((a, b) => a.nom.localeCompare(b.nom, 'fr')),
    }))
    .filter((g) => g.effets.length > 0);
};

/** Schéma zod → JSON Schema « tel qu'on l'écrit » (les champs à valeur par défaut sont facultatifs). */
export const enJsonSchema = (s: z.ZodType): SchemaJson => z.toJSONSchema(s, { io: 'input', unrepresentable: 'any' }) as SchemaJson;

const champsCalcules = new Map<string, Champ[]>();

/** Champs du formulaire des réglages d'un effet (calculés une seule fois par effet). */
export const champsReglages = (id: string): Champ[] => {
  if (!champsCalcules.has(id)) {
    const fiche = trouverFiche(id);
    champsCalcules.set(id, fiche ? champsDepuisSchema(enJsonSchema(fiche.reglages)) : []);
  }
  return champsCalcules.get(id)!;
};
