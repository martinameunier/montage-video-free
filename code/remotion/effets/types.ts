/**
 * Types communs du système d'effets.
 *
 * Chaque effet vit dans son propre dossier `remotion/effets/<identifiant>/` avec deux fichiers :
 *
 * - `fiche.ts`   : la carte d'identité de l'effet (nom, description, famille, réglages).
 *                  Sans JSX, elle est lue aussi par le serveur et le MCP.
 * - `dessin.tsx` : comment l'effet se dessine dans le moteur Remotion.
 *
 * Le script `scripts/generer-registre-effets.ts` trouve tous les dossiers et écrit les
 * registres. Ajouter un effet = créer un dossier avec ces deux fichiers, puis lancer
 * `npm run effets` (fait automatiquement par `npm run preparer` et par les tests).
 *
 * Les quatre genres d'effets :
 *
 * | Genre       | S'applique à        | Exemples                                   |
 * | ----------- | ------------------- | ------------------------------------------ |
 * | `animation` | un élément          | pop, fondu, glisser (entrée, sortie), flottement (mouvement) |
 * | `filtre`    | un élément          | lueur, teinte, noir et blanc, contour      |
 * | `calque`    | son propre élément  | traits de vitesse, tampon, boutons OUI/NON, transitions |
 * | `camera`    | toute la scène      | secousse, zoom caméra                      |
 */
import type { z } from 'zod';

export type Genre = 'animation' | 'filtre' | 'calque' | 'camera';

/** Familles, pour ranger les effets dans la bibliothèque. */
export type Famille =
  | 'entree-sortie' // animations d'apparition et de disparition
  | 'mouvement' // animations continues pendant l'affichage
  | 'texte' // animations propres au texte (machine à écrire…)
  | 'filtre' // filtres visuels
  | 'superposition' // calques plein écran (traits de vitesse, neige…)
  | 'element' // calques posés à un endroit (tampon, bulle, boutons…)
  | 'transition' // calques plein écran qui font passer d'une scène à l'autre
  | 'camera'; // mouvements de toute la scène

export const LIBELLES_FAMILLES: Record<Famille, string> = {
  'entree-sortie': 'Entrées et sorties',
  mouvement: 'Mouvements continus',
  texte: 'Animations de texte',
  filtre: 'Filtres',
  superposition: 'Superpositions plein écran',
  element: 'Éléments graphiques',
  transition: 'Transitions',
  camera: 'Caméra (toute la scène)',
};

/** Carte d'identité d'un effet. */
export type Fiche<R extends z.ZodObject = z.ZodObject> = {
  /** Identifiant unique, identique au nom du dossier (minuscules et tirets). */
  id: string;
  /** Nom affiché. */
  nom: string;
  /** Une ou deux phrases : ce que fait l'effet et quand l'utiliser (Claude les lit). */
  description: string;
  genre: Genre;
  famille: Famille;
  /** Pour une animation : utilisable en entrée, en sortie, ou en mouvement continu. */
  usages?: ('entree' | 'sortie' | 'mouvement')[];
  /** Pour une animation de texte : ne marche que sur un élément texte. */
  texteSeulement?: boolean;
  /** Durée conseillée en secondes (animations d'entrée, transitions…). */
  dureeConseillee?: number;
  /** Mots-clés pour la recherche. */
  motsCles?: string[];
  /** Réglages : un objet zod dont chaque champ a une valeur par défaut et une description. */
  reglages: R;
};

/** Aide à déclarer une fiche avec des types précis. */
export const definirFiche = <R extends z.ZodObject>(fiche: Fiche<R>): Fiche<R> => fiche;

/** Réglages complets (avec valeurs par défaut) d'une fiche. */
export type Reglages<F extends Fiche> = z.output<F['reglages']>;
