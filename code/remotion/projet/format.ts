/**
 * Formats de vidéo : vertical (9:16), paysage (16:9), carré (1:1), portrait (4:5) ou sur mesure.
 *
 * Pour que tout s'adapte au format choisi, un projet n'utilise jamais de pixels « réels » :
 * - les positions (x, y) sont en POURCENTAGE de la largeur et de la hauteur (50, 50 = centre) ;
 * - les tailles (texte, images, épaisseurs…) sont en « points » : le petit côté de la vidéo
 *   mesure toujours 1080 points. En 1080 × 1920 comme en 1920 × 1080, 1 point = 1 pixel ;
 *   en 4K (2160 × 3840), 1 point = 2 pixels.
 *
 * Ainsi un titre de 90 points centré reste centré et lisible quand on passe du vertical au
 * paysage, et un projet 1080p s'exporte en 4K sans rien changer.
 *
 * Sans JSX : utilisé par le serveur, le moteur, le MCP et les tests.
 */
import { z } from 'zod';

/** Taille du petit côté de la vidéo, en points. */
export const PETIT_COTE = 1080;

/** Formats prêts à l'emploi, avec leurs usages courants. */
export const MODELES_FORMAT = {
  vertical: { largeur: 1080, hauteur: 1920, libelle: 'Vertical 9:16 (TikTok, Reels, Shorts, stories)' },
  paysage: { largeur: 1920, hauteur: 1080, libelle: 'Paysage 16:9 (YouTube, écran)' },
  carre: { largeur: 1080, hauteur: 1080, libelle: 'Carré 1:1 (publication Instagram, Facebook)' },
  portrait: { largeur: 1080, hauteur: 1350, libelle: 'Portrait 4:5 (publication Instagram)' },
} as const;

export type ModeleFormat = keyof typeof MODELES_FORMAT;

/** Dimension sur mesure : paire (exigée par l'encodage H.264), entre 240 et 4096 pixels. */
const dimension = z
  .number()
  .int()
  .min(240)
  .max(4096)
  .refine((n) => n % 2 === 0, 'La dimension doit être un nombre pair.');

export const schemaFormat = z
  .object({
    modele: z
      .enum(Object.keys(MODELES_FORMAT) as [ModeleFormat, ...ModeleFormat[]])
      .default('vertical')
      .describe('vertical (1080 × 1920), paysage (1920 × 1080), carre (1080 × 1080) ou portrait (1080 × 1350).'),
    largeur: dimension.optional().describe('Largeur sur mesure, en pixels (remplace celle du modèle, avec hauteur).'),
    hauteur: dimension.optional().describe('Hauteur sur mesure, en pixels (remplace celle du modèle, avec largeur).'),
    imagesParSeconde: z.union([z.literal(24), z.literal(25), z.literal(30), z.literal(50), z.literal(60)]).default(30),
  })
  .refine((f) => (f.largeur === undefined) === (f.hauteur === undefined), {
    message: 'Donne la largeur ET la hauteur pour un format sur mesure.',
  });

export type Format = z.infer<typeof schemaFormat>;

/** Dimensions réelles d'un format : pixels de la vidéo et taille de la scène en points. */
export type Dimensions = {
  /** Taille de la vidéo, en pixels. */
  largeur: number;
  hauteur: number;
  fps: number;
  /** Nombre de pixels par point. */
  echelle: number;
  /** Taille de la scène, en points (le petit côté vaut 1080). */
  largeurScene: number;
  hauteurScene: number;
};

/** Calcule les dimensions d'un format (valeurs par défaut comprises). */
export const dimensionsFormat = (format: Partial<Format> = {}): Dimensions => {
  const modele = MODELES_FORMAT[format.modele ?? 'vertical'];
  const largeur = format.largeur ?? modele.largeur;
  const hauteur = format.hauteur ?? modele.hauteur;
  const echelle = Math.min(largeur, hauteur) / PETIT_COTE;
  return {
    largeur,
    hauteur,
    fps: format.imagesParSeconde ?? 30,
    echelle,
    largeurScene: largeur / echelle,
    hauteurScene: hauteur / echelle,
  };
};

/**
 * Zone sûre, en pourcentage : les bords que les boutons et légendes des réseaux sociaux
 * risquent de cacher. Plus large en vertical (boutons à droite, légende en bas).
 */
export const zoneSure = (format: Partial<Format> = {}) => {
  const { largeur, hauteur } = dimensionsFormat(format);
  return hauteur > largeur * 1.5
    ? { gauche: 10, droite: 90, haut: 13, bas: 78 }
    : { gauche: 5, droite: 95, haut: 6, bas: 92 };
};
