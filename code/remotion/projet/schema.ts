/**
 * Format d'un projet de vidéo.
 *
 * Un projet est un fichier JSON rangé dans le dossier « projets ». Il décrit la vidéo
 * entièrement : durée, fond, musique, et la liste des éléments (textes, images, vidéos,
 * effets) avec leur moment d'apparition. Ce fichier est lisible par un humain et par Claude.
 *
 * Ce schéma (bibliothèque zod) sert à la fois :
 * - au serveur, pour vérifier un projet avant de l'enregistrer ;
 * - au moteur Remotion, pour le dessiner ;
 * - au serveur MCP, pour expliquer à Claude le format attendu.
 *
 * Unités (voir format.ts) : temps en secondes ; positions x, y en POURCENTAGE de la largeur
 * et de la hauteur (0,0 = coin en haut à gauche, 50,50 = centre) ; tailles en points (le petit
 * côté de la vidéo mesure 1080 points) ; angles en degrés ; opacité de 0 à 1.
 * Grâce à ces unités, un projet s'adapte tout seul quand on change de format.
 *
 * Ce fichier ne contient pas de JSX : il est importé tel quel par le serveur Node.
 */
import { z } from 'zod';
import { MODELES_FORMAT, schemaFormat } from './format.ts';

/** Images par seconde par défaut. */
export const IMAGES_PAR_SECONDE = 30;

/** Version du format. À augmenter (avec une conversion) si le format change de façon incompatible. */
export const VERSION_FORMAT = 1;

/** Couleur CSS : "#E8B64C", "#00000080" (avec transparence), "rgba(…)", "white"… */
const couleur = z.string().min(1).describe('Couleur CSS, par exemple "#E8B64C" ou "#00000080".');

/** Un effet appliqué, avec ses réglages (les réglages absents prennent leur valeur par défaut). */
export const schemaEffetApplique = z.object({
  effet: z.string().describe('Identifiant de l’effet, par exemple "pop" ou "lueur". Voir lister_effets.'),
  reglages: z.record(z.string(), z.unknown()).default({}).describe('Réglages de l’effet ; les absents prennent leur valeur par défaut.'),
});

/** Animation d'entrée ou de sortie : un effet d'animation et sa durée. */
export const schemaAnimation = schemaEffetApplique.extend({
  duree: z.number().positive().max(10).default(0.5).describe('Durée de l’animation, en secondes.'),
});

/** Un morceau de texte d'une couleur donnée (pour colorer certains mots d'une phrase). */
export const schemaMorceau = z.object({
  texte: z.string(),
  couleur: couleur.optional().describe('Couleur de ce morceau ; sinon la couleur du texte.'),
});

/** Champs communs à tous les éléments posés sur la timeline. */
const champsCommuns = {
  id: z.string().min(1).describe('Identifiant unique dans le projet, par exemple "titre".'),
  nom: z.string().optional().describe('Nom lisible affiché dans l’éditeur.'),
  debut: z.number().min(0).describe('Moment d’apparition, en secondes depuis le début.'),
  duree: z.number().positive().describe('Durée d’affichage, en secondes.'),
  piste: z.number().int().min(0).default(0).describe('Piste de la timeline : plus le numéro est grand, plus l’élément est au premier plan.'),
  x: z.number().default(50).describe('Position horizontale du centre, en % de la largeur (50 = milieu).'),
  y: z.number().default(50).describe('Position verticale du centre, en % de la hauteur (50 = milieu).'),
  echelle: z.number().positive().default(1).describe('Zoom : 1 = taille normale.'),
  rotation: z.number().default(0).describe('Rotation en degrés, sens des aiguilles d’une montre.'),
  opacite: z.number().min(0).max(1).default(1).describe('Opacité de 0 (invisible) à 1 (opaque).'),
  entree: schemaAnimation.optional().describe('Animation d’apparition.'),
  sortie: schemaAnimation.optional().describe('Animation de disparition.'),
  mouvements: z.array(schemaEffetApplique).default([]).describe('Animations continues pendant l’affichage (flottement, pulsation…).'),
  filtres: z.array(schemaEffetApplique).default([]).describe('Filtres visuels (lueur, teinte, flou…).'),
  parFormat: z
    .record(z.string(), z.record(z.string(), z.unknown()))
    .optional()
    .describe('Ajustements propres à un format, par exemple { "paysage": { "x": 30, "y": 50, "taille": 70 } }. Ils remplacent les champs donnés quand la vidéo est dans ce format.'),
};

export const schemaElementTexte = z.object({
  ...champsCommuns,
  type: z.literal('texte'),
  texte: z.union([z.string(), z.array(schemaMorceau)]).describe('Le texte, ou une liste de morceaux de couleurs différentes. « \\n » passe à la ligne.'),
  police: z.string().default('Montserrat').describe('Nom de la police (voir lister_polices).'),
  taille: z.number().positive().default(80).describe('Taille du texte, en points (le petit côté de la vidéo = 1080).'),
  graisse: z.number().int().min(100).max(900).default(700).describe('Graisse : 400 normal, 700 gras, 900 très gras.'),
  italique: z.boolean().default(false),
  couleur: couleur.default('#FFFFFF'),
  alignement: z.enum(['gauche', 'centre', 'droite']).default('centre'),
  largeurMax: z.number().positive().max(100).default(80).describe('Largeur maximale avant retour à la ligne, en % de la largeur de la vidéo.'),
  interligne: z.number().positive().default(1.2),
  espacement: z.number().default(0).describe('Espace ajouté entre les lettres, en points.'),
  contour: z.object({ couleur, epaisseur: z.number().min(0) }).optional().describe('Contour des lettres.'),
  ombre: z.object({ couleur, flou: z.number().min(0).default(0), x: z.number().default(0), y: z.number().default(6) }).optional(),
  fond: z.object({ couleur, marge: z.number().min(0).default(24), arrondi: z.number().min(0).default(16) }).optional().describe('Bandeau de couleur derrière le texte.'),
});

export const schemaElementImage = z.object({
  ...champsCommuns,
  type: z.literal('image'),
  fichier: z.string().describe('Chemin dans le dossier de travail, par exemple "medias/images/photo.png".'),
  pleinEcran: z.boolean().default(false).describe('Occupe tout l’écran, quel que soit le format (x, y, largeur et hauteur sont alors ignorés).'),
  largeur: z.number().positive().optional().describe('Largeur affichée, en points ; sinon la taille d’origine.'),
  hauteur: z.number().positive().optional().describe('Hauteur affichée, en points ; sinon proportionnelle.'),
  ajustement: z.enum(['contenir', 'couvrir']).default('couvrir').describe('Avec pleinEcran ou largeur ET hauteur : « contenir » garde toute l’image (bandes possibles), « couvrir » remplit le cadre (bords coupés).'),
  arrondi: z.number().min(0).default(0).describe('Coins arrondis, en points.'),
  pixelArt: z.boolean().default(false).describe('Agrandit sans lisser les pixels (pour le pixel art).'),
});

export const schemaElementVideo = z.object({
  ...champsCommuns,
  type: z.literal('video'),
  fichier: z.string().describe('Chemin dans le dossier de travail, par exemple "medias/videos/capture.mp4".'),
  pleinEcran: z.boolean().default(true).describe('Occupe tout l’écran, quel que soit le format.'),
  largeur: z.number().positive().optional().describe('Largeur, en points (si pleinEcran est faux) ; sinon toute la largeur.'),
  hauteur: z.number().positive().optional(),
  debutDansFichier: z.number().min(0).default(0).describe('À partir de quelle seconde du fichier lire.'),
  vitesse: z.number().positive().max(16).default(1).describe('Vitesse de lecture : 2 = deux fois plus vite.'),
  ajustement: z.enum(['contenir', 'couvrir']).default('couvrir'),
});

export const schemaElementEffet = z.object({
  ...champsCommuns,
  type: z.literal('effet'),
  effet: z.string().describe('Identifiant d’un effet de type calque (superposition, élément ou transition).'),
  reglages: z.record(z.string(), z.unknown()).default({}),
});

export const schemaElement = z.discriminatedUnion('type', [
  schemaElementTexte,
  schemaElementImage,
  schemaElementVideo,
  schemaElementEffet,
]);

export const schemaFond = z.discriminatedUnion('type', [
  z.object({ type: z.literal('couleur'), couleur: couleur.default('#0B0F1C') }),
  z.object({
    type: z.literal('degrade'),
    couleurs: z.array(couleur).min(2).default(['#1D2A4A', '#0B0F1C']),
    forme: z.enum(['radial', 'vertical', 'diagonal']).default('radial'),
  }),
  z.object({
    type: z.literal('image'),
    fichier: z.string(),
    flou: z.number().min(0).default(0).describe('Flou du fond, en points.'),
    assombrir: z.number().min(0).max(1).default(0).describe('0 = intact, 1 = noir.'),
  }),
]);

export const schemaMusique = z.object({
  fichier: z.string().describe('Chemin, par exemple "medias/musiques/theme.mp3".'),
  volume: z.number().min(0).max(2).default(1),
  debutDansFichier: z.number().min(0).default(0).describe('À partir de quelle seconde du fichier commencer.'),
  fonduEntree: z.number().min(0).default(0).describe('Durée du fondu d’entrée, en secondes.'),
  fonduSortie: z.number().min(0).default(1).describe('Durée du fondu de fin, en secondes.'),
});

export const schemaProjet = z.object({
  version: z.literal(VERSION_FORMAT).default(VERSION_FORMAT),
  nom: z.string().min(1).describe('Nom du projet.'),
  serie: z.string().optional().describe('Série ou catégorie libre : POV, Quiz, Tutoriel…'),
  duree: z.number().positive().max(600).describe('Durée totale de la vidéo, en secondes.'),
  format: schemaFormat.default({ modele: 'vertical', imagesParSeconde: 30 }).describe('Format de la vidéo (vertical par défaut).'),
  fond: schemaFond.default({ type: 'couleur', couleur: '#0B0F1C' }),
  musique: schemaMusique.optional(),
  elements: z.array(schemaElement).default([]),
});

export type EffetApplique = z.infer<typeof schemaEffetApplique>;
export type Animation = z.infer<typeof schemaAnimation>;
export type Morceau = z.infer<typeof schemaMorceau>;
export type ElementTexte = z.infer<typeof schemaElementTexte>;
export type ElementImage = z.infer<typeof schemaElementImage>;
export type ElementVideo = z.infer<typeof schemaElementVideo>;
export type ElementEffet = z.infer<typeof schemaElementEffet>;
export type Element = z.infer<typeof schemaElement>;
export type Fond = z.infer<typeof schemaFond>;
export type Musique = z.infer<typeof schemaMusique>;
export type Projet = z.infer<typeof schemaProjet>;
/** Projet tel qu'on l'écrit (les champs ayant une valeur par défaut sont facultatifs). */
export type ProjetSaisi = z.input<typeof schemaProjet>;

/** Convertit des secondes en numéro d'image (arrondi à l'image la plus proche). */
export const secondesEnImages = (secondes: number, fps = IMAGES_PAR_SECONDE): number => Math.round(secondes * fps);

/** Durée totale d'un projet, en images (au moins 1). */
export const dureeEnImages = (projet: Pick<Projet, 'duree'>, fps = IMAGES_PAR_SECONDE): number =>
  Math.max(1, secondesEnImages(projet.duree, fps));

/** Problème détecté dans un projet. */
export type Probleme = { chemin: string; message: string };

/**
 * Vérifie un projet et le complète avec les valeurs par défaut.
 * Renvoie soit le projet complet, soit la liste des problèmes en français.
 */
export const validerProjet = (donnees: unknown): { ok: true; projet: Projet } | { ok: false; problemes: Probleme[] } => {
  const resultat = schemaProjet.safeParse(donnees);
  if (!resultat.success) {
    return {
      ok: false,
      problemes: resultat.error.issues.map((i) => ({ chemin: i.path.join('.') || '(projet)', message: i.message })),
    };
  }
  const projet = resultat.data;
  const problemes: Probleme[] = [];
  const ids = new Set<string>();
  projet.elements.forEach((el, i) => {
    if (ids.has(el.id)) problemes.push({ chemin: `elements.${i}.id`, message: `Identifiant en double : « ${el.id} ».` });
    ids.add(el.id);
    if (el.debut >= projet.duree) {
      problemes.push({ chemin: `elements.${i}.debut`, message: `« ${el.id} » commence après la fin de la vidéo (${projet.duree} s).` });
    }
  });
  projet.elements.forEach((el, i) => {
    for (const [modele, ajustement] of Object.entries(el.parFormat ?? {})) {
      if (!(modele in MODELES_FORMAT)) {
        problemes.push({ chemin: `elements.${i}.parFormat.${modele}`, message: `Format inconnu : « ${modele} » (formats : ${Object.keys(MODELES_FORMAT).join(', ')}).` });
        continue;
      }
      const r = schemaElement.safeParse({ ...el, ...ajustement, id: el.id, type: el.type });
      if (!r.success) {
        for (const issue of r.error.issues) {
          problemes.push({ chemin: `elements.${i}.parFormat.${modele}.${issue.path.join('.')}`, message: issue.message });
        }
      }
    }
  });
  return problemes.length ? { ok: false, problemes } : { ok: true, projet };
};

/**
 * Applique au projet les ajustements « parFormat » de ses éléments pour son format actuel.
 * Exemple : un titre en y = 25 % en vertical, mais en y = 15 % et plus petit en paysage.
 * Un ajustement invalide est ignoré ici (verifierProjet le signale).
 */
export const projetPourFormat = (projet: Projet): Projet => {
  const modele = projet.format.modele;
  return {
    ...projet,
    elements: projet.elements.map((el) => {
      const ajustement = el.parFormat?.[modele];
      if (!ajustement) return el;
      const resultat = schemaElement.safeParse({ ...el, ...ajustement, id: el.id, type: el.type });
      return resultat.success ? resultat.data : el;
    }),
  };
};
