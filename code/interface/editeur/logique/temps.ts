/**
 * Calculs de la timeline : conversions secondes ↔ pixels, aimantation, bornes.
 * Fonctions pures, testées unitairement.
 */

/** Arrondit au dixième de seconde (pas de la timeline). */
export const arrondir = (secondes: number, pas = 0.1): number => Math.round(secondes / pas) * pas;

/** Borne une valeur entre min et max. */
export const borner = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));

/** Secondes → pixels, et l'inverse, pour un zoom donné (pixels par seconde). */
export const enPixels = (secondes: number, zoom: number): number => secondes * zoom;
export const enSecondes = (pixels: number, zoom: number): number => pixels / zoom;

/**
 * Aimante un instant vers le repère le plus proche (début ou fin d'un autre élément, tête de
 * lecture, 0) s'il en est assez près. `seuil` est en secondes.
 */
export const aimanter = (t: number, reperes: number[], seuil: number): number => {
  let meilleur = t;
  let ecart = seuil;
  for (const r of reperes) {
    const d = Math.abs(r - t);
    if (d <= ecart) {
      ecart = d;
      meilleur = r;
    }
  }
  return meilleur;
};

/** Affiche un temps : 75,3 s → « 1:15.3 ». */
export const formaterTemps = (secondes: number): string => {
  const s = Math.max(0, secondes);
  const minutes = Math.floor(s / 60);
  const reste = s - minutes * 60;
  return `${minutes}:${reste.toFixed(1).padStart(4, '0')}`;
};

/** Pas des graduations de la règle selon le zoom : au moins ~60 pixels entre deux nombres. */
export const pasGraduation = (zoom: number): number => {
  const pas = [0.5, 1, 2, 5, 10, 15, 30, 60];
  return pas.find((p) => p * zoom >= 60) ?? 60;
};
