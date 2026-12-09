/**
 * Types des « dessins » d'effets (la partie qui dessine dans le moteur Remotion).
 * Voir types.ts pour l'organisation générale du système d'effets.
 */
import type React from 'react';

/**
 * Modification visuelle produite par une animation (ou une caméra) à un instant donné.
 * Tous les champs sont facultatifs ; plusieurs animations se combinent (voir projet/combiner.ts).
 */
export type StyleAnimation = {
  /** Multiplie l'opacité (0 à 1). */
  opacite?: number;
  /** Décalages en pixels. */
  dx?: number;
  dy?: number;
  /** Multiplie l'échelle. */
  echelle?: number;
  echelleX?: number;
  echelleY?: number;
  /** Ajoute une rotation, en degrés. */
  rotation?: number;
  /** Rotation autour de l'axe vertical (retournement de carte), en degrés. */
  rotationY?: number;
  /** Ajoute un flou, en pixels. */
  flou?: number;
  /** Filtre CSS supplémentaire (par exemple "hue-rotate(40deg)"). */
  filtre?: string;
  /** Découpe CSS (clip-path), par exemple "inset(0 50% 0 0)". */
  decoupe?: string;
  /** Texte : part visible de 0 à 1, lettre par lettre ou mot par mot. */
  revelationTexte?: { part: number; par: 'lettre' | 'mot' };
  /** Texte : trait qui barre le texte, tracé de 0 à 1. */
  barre?: { part: number; couleur: string; epaisseur: number };
};

/** Ce que reçoit le calcul d'une animation. */
export type ContexteAnimation<R> = {
  /** Entrée : 0 → 1 pendant l'apparition. Sortie : 1 → 0 pendant la disparition. Mouvement : 0 → 1 sur toute la durée. */
  progression: number;
  /** Secondes écoulées depuis l'apparition de l'élément. */
  temps: number;
  /** Durée d'affichage de l'élément, en secondes. */
  duree: number;
  /** « entree », « sortie » ou « mouvement ». */
  usage: 'entree' | 'sortie' | 'mouvement';
  reglages: R;
  fps: number;
  /** Taille de la scène, en points (le petit côté vaut 1080) : sert aux effets de caméra. */
  largeur: number;
  hauteur: number;
};

export type DessinAnimation<R = Record<string, unknown>> = {
  genre: 'animation' | 'camera';
  calculer: (contexte: ContexteAnimation<R>) => StyleAnimation;
};

/** Propriétés communes reçues par les composants d'effets. */
export type ProprietesEffet<R> = {
  reglages: R;
  /** Numéro d'image depuis l'apparition de l'élément. */
  image: number;
  fps: number;
  /** Durée de l'élément, en images. */
  dureeImages: number;
  /** Taille de la scène, en points (le petit côté vaut 1080 quel que soit le format). */
  largeur: number;
  hauteur: number;
  /** Transforme un chemin du dossier de travail (« medias/images/x.png ») en adresse utilisable. */
  urlMedia: (fichier: string) => string;
  /** Identifiant unique de l'élément (utile pour nommer des filtres SVG sans collision). */
  idElement: string;
};

export type DessinFiltre<R = Record<string, unknown>> = {
  genre: 'filtre';
  /** Enveloppe le contenu de l'élément (`children`) et lui applique le filtre. */
  Enveloppe: React.FC<ProprietesEffet<R> & { children: React.ReactNode }>;
};

export type DessinCalque<R = Record<string, unknown>> = {
  genre: 'calque';
  Composant: React.FC<ProprietesEffet<R>>;
};

export type Dessin<R = never> = DessinAnimation<R> | DessinFiltre<R> | DessinCalque<R>;

/** Aides pour déclarer un dessin avec les types des réglages de sa fiche. */
export const definirAnimation = <R,>(dessin: DessinAnimation<R>) => dessin;
export const definirFiltre = <R,>(dessin: DessinFiltre<R>) => dessin;
export const definirCalque = <R,>(dessin: DessinCalque<R>) => dessin;
