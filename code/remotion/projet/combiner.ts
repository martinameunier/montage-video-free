/**
 * Calcul de l'état animé d'un élément à un instant donné (sans JSX, testé unitairement).
 *
 * Un élément peut avoir une animation d'entrée, une de sortie et plusieurs mouvements continus.
 * Ce module appelle chaque animation au bon moment et combine leurs effets en un seul style.
 */
import type { DessinAnimation, StyleAnimation } from '../effets/dessin-types.ts';
import type { Animation, EffetApplique } from './schema.ts';

/** Combine plusieurs styles : opacités et échelles se multiplient, décalages et rotations s'additionnent. */
export const combinerStyles = (styles: StyleAnimation[]): StyleAnimation => {
  const total: StyleAnimation = { opacite: 1, dx: 0, dy: 0, echelle: 1, echelleX: 1, echelleY: 1, rotation: 0, rotationY: 0, flou: 0 };
  const filtres: string[] = [];
  for (const s of styles) {
    if (s.opacite !== undefined) total.opacite! *= s.opacite;
    if (s.dx) total.dx! += s.dx;
    if (s.dy) total.dy! += s.dy;
    if (s.echelle !== undefined) total.echelle! *= s.echelle;
    if (s.echelleX !== undefined) total.echelleX! *= s.echelleX;
    if (s.echelleY !== undefined) total.echelleY! *= s.echelleY;
    if (s.rotation) total.rotation! += s.rotation;
    if (s.rotationY) total.rotationY! += s.rotationY;
    if (s.flou) total.flou! += s.flou;
    if (s.filtre) filtres.push(s.filtre);
    if (s.decoupe) total.decoupe = s.decoupe;
    if (s.revelationTexte) {
      // Si deux animations révèlent le texte, on garde la plus en retard.
      if (!total.revelationTexte || s.revelationTexte.part < total.revelationTexte.part) total.revelationTexte = s.revelationTexte;
    }
    if (s.barre) total.barre = s.barre;
  }
  if (filtres.length) total.filtre = filtres.join(' ');
  return total;
};

/** Ce qu'il faut pour calculer les animations d'un élément. */
export type EntreeCalcul = {
  /** Secondes écoulées depuis l'apparition de l'élément. */
  temps: number;
  /** Durée d'affichage de l'élément, en secondes. */
  duree: number;
  fps: number;
  /** Taille de la scène, en points. */
  largeur: number;
  hauteur: number;
  entree?: Animation;
  sortie?: Animation;
  mouvements: EffetApplique[];
  /** Renvoie le dessin d'une animation et ses réglages complets (ou null si l'effet est inconnu). */
  trouver: (effet: EffetApplique) => { dessin: DessinAnimation<unknown>; reglages: unknown } | null;
};

/**
 * Calcule le style animé d'un élément.
 * - Entrée : progression de 0 à 1 pendant sa durée, puis 1 (l'animation est finie).
 * - Sortie : progression de 1 à 0 à la fin de l'affichage.
 * - Mouvements : appelés à chaque instant, avec une progression de 0 à 1 sur toute la durée.
 */
export const calculerStyleElement = ({ temps, duree, fps, largeur, hauteur, entree, sortie, mouvements, trouver }: EntreeCalcul): StyleAnimation => {
  const styles: StyleAnimation[] = [];
  const appeler = (effet: EffetApplique, progression: number, usage: 'entree' | 'sortie' | 'mouvement') => {
    const trouve = trouver(effet);
    if (trouve) styles.push(trouve.dessin.calculer({ progression, temps, duree, usage, reglages: trouve.reglages, fps, largeur, hauteur }));
  };

  if (entree && temps < entree.duree) appeler(entree, temps / entree.duree, 'entree');
  if (sortie && temps > duree - sortie.duree) appeler(sortie, Math.max(0, (duree - temps) / sortie.duree), 'sortie');
  for (const mouvement of mouvements) appeler(mouvement, duree > 0 ? Math.min(1, temps / duree) : 1, 'mouvement');
  return combinerStyles(styles);
};

/** Transforme un style combiné en propriétés CSS « transform », « filter », « opacity » et « clip-path ». */
export const styleEnCss = (s: StyleAnimation, base: { echelle: number; rotation: number; opacite: number }) => {
  const transformations = [
    `translate(${s.dx ?? 0}px, ${s.dy ?? 0}px)`,
    `rotate(${base.rotation + (s.rotation ?? 0)}deg)`,
    s.rotationY ? `perspective(1200px) rotateY(${s.rotationY}deg)` : '',
    `scale(${base.echelle * (s.echelle ?? 1) * (s.echelleX ?? 1)}, ${base.echelle * (s.echelle ?? 1) * (s.echelleY ?? 1)})`,
  ].filter(Boolean);
  const filtres = [s.flou ? `blur(${s.flou}px)` : '', s.filtre ?? ''].filter(Boolean).join(' ');
  return {
    transform: transformations.join(' '),
    opacity: Math.max(0, Math.min(1, base.opacite * (s.opacite ?? 1))),
    filter: filtres || undefined,
    clipPath: s.decoupe,
  };
};
