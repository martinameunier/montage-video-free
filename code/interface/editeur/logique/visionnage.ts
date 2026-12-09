/**
 * Règle du visionnage continu : déplacer le curseur pendant la lecture ne doit pas arrêter le
 * visionnage. Certains navigateurs mettent le lecteur en pause pendant un saut ; on reprend
 * alors la lecture si la pause et le saut sont arrivés ensemble.
 */

/** Écart maximal (ms) entre une pause et un saut pour les considérer comme un seul geste. */
export const ECART_SAUT = 1000;

export type HistoireLecture = {
  /** Le lecteur jouait juste avant la dernière pause. */
  lisaitAvantPause: boolean;
  instantPause: number | null;
  instantSaut: number | null;
};

/** Vrai s'il faut relancer la lecture : la dernière pause vient d'un saut, pas d'un clic sur Pause. */
export const reprendreApresSaut = (h: HistoireLecture, ecart = ECART_SAUT): boolean =>
  h.lisaitAvantPause && h.instantPause !== null && h.instantSaut !== null && Math.abs(h.instantSaut - h.instantPause) < ecart;
