/**
 * Petits outils de calcul partagés par les effets. Fonctions pures, testées dans tests/outils-effets.test.ts.
 */

/** Garde une valeur entre deux bornes. */
export const borner = (valeur: number, min = 0, max = 1): number => Math.min(max, Math.max(min, valeur));

/** Interpolation linéaire entre a et b (t de 0 à 1). */
export const melanger = (a: number, b: number, t: number): number => a + (b - a) * t;

/**
 * Générateur pseudo-aléatoire déterministe (algorithme mulberry32).
 * Avec la même graine, il donne toujours la même suite : indispensable pour que
 * chaque image d'une vidéo soit identique à chaque rendu (neige, particules…).
 */
export const aleatoire = (graine: number): (() => number) => {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Transforme un texte (identifiant d'élément…) en nombre, pour servir de graine. */
export const graineDepuisTexte = (texte: string): number => {
  let h = 2166136261;
  for (let i = 0; i < texte.length; i++) h = Math.imul(h ^ texte.charCodeAt(i), 16777619);
  return h >>> 0;
};

/** Courbe douce « entrée et sortie » (smoothstep). */
export const douce = (t: number): number => {
  const x = borner(t);
  return x * x * (3 - 2 * x);
};

/** Courbe qui démarre vite et ralentit (sortie cubique). */
export const ralentir = (t: number): number => 1 - Math.pow(1 - borner(t), 3);

/** Courbe qui démarre lentement et accélère (entrée cubique). */
export const accelerer = (t: number): number => Math.pow(borner(t), 3);

/**
 * Rebond amorti de 0 vers 1 (dépasse un peu puis se stabilise), calculé sans état.
 * rebond : 0 = aucun dépassement, 1 = très élastique.
 */
export const rebondir = (t: number, rebond = 0.5): number => {
  const x = borner(t);
  if (x >= 1) return 1;
  const amortissement = melanger(9, 3, borner(rebond));
  const oscillations = melanger(1.5, 3, borner(rebond));
  return 1 - Math.exp(-amortissement * x) * Math.cos(oscillations * Math.PI * x);
};

/** Convertit "#RRGGBB" ou "#RGB" en composantes 0 à 1. Renvoie du blanc si la couleur est illisible. */
export const couleurEnRvb = (hex: string): [number, number, number] => {
  const propre = hex.trim().replace('#', '');
  const plein = propre.length === 3 ? propre.split('').map((c) => c + c).join('') : propre.slice(0, 6);
  if (!/^[0-9a-fA-F]{6}$/.test(plein)) return [1, 1, 1];
  return [0, 2, 4].map((i) => parseInt(plein.slice(i, i + 2), 16) / 255) as [number, number, number];
};

/** Coefficients de luminance (perception humaine du rouge, du vert et du bleu). */
const LUMINANCE = [0.2126, 0.7152, 0.0722];

/**
 * Matrice SVG feColorMatrix qui teinte une image dans une couleur, avec une force de 0 à 1.
 * Force 1 : l'image devient un camaïeu de la couleur ; force 0 : image intacte.
 */
export const matriceTeinte = (couleur: string, force: number): string => {
  const [r, v, b] = couleurEnRvb(couleur);
  const f = borner(force);
  const lignes = [r, v, b].map((c, ligne) =>
    [0, 1, 2].map((colonne) => (1 - f) * (ligne === colonne ? 1 : 0) + f * LUMINANCE[colonne] * c * 1.6),
  );
  return lignes.map((l) => [...l, 0, 0].map((n) => n.toFixed(4)).join(' ')).join(' ') + ' 0 0 0 1 0';
};

/**
 * Matrice SVG feColorMatrix « duotone » : les ombres prennent la couleur sombre,
 * les lumières la couleur claire.
 */
export const matriceDuotone = (sombre: string, clair: string): string => {
  const s = couleurEnRvb(sombre);
  const c = couleurEnRvb(clair);
  return [0, 1, 2]
    .map((i) => [...LUMINANCE.map((l) => (c[i] - s[i]) * l), 0, s[i]].map((n) => n.toFixed(4)).join(' '))
    .join(' ') + ' 0 0 0 1 0';
};

/** Position d'une particule qui tombe (ou monte) en boucle, entre -marge et hauteur + marge. */
export const positionEnBoucle = (depart: number, vitesse: number, temps: number, hauteur: number, marge = 50): number => {
  const course = hauteur + 2 * marge;
  return ((((depart + vitesse * temps) % course) + course) % course) - marge;
};

/** Découpe un texte en lettres ou en mots et renvoie combien en montrer pour une part de 0 à 1. */
export const nombreVisible = (total: number, part: number): number => Math.round(borner(part) * total);

/**
 * Pour les transitions : part de l'écran couverte (0 → 1 → 0) selon l'avancement `p` (0 à 1).
 * L'écran se couvre pendant la première moitié, reste couvert un court instant (`pause`, en part
 * de la durée totale), puis se découvre. Le changement de scène doit se faire au milieu.
 */
export const couverture = (p: number, pause = 0.1): number => {
  const demi = (1 - pause) / 2;
  if (p <= demi) return douce(p / demi);
  if (p <= demi + pause) return 1;
  return douce((1 - p) / demi);
};

/** Pour les transitions : vrai pendant la seconde moitié (l'écran se découvre). */
export const phaseRetour = (p: number): boolean => p > 0.5;
