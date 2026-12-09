/**
 * Formulaires générés automatiquement à partir des schémas (zod → JSON Schema).
 *
 * Le même mécanisme sert aux réglages des éléments (texte, image…) et à ceux de chacun des
 * 95 effets : un nouvel effet a donc son formulaire sans rien écrire dans l'éditeur.
 * Fonctions pures, testées unitairement.
 */

/** Morceau de JSON Schema (seules les parties utiles ici sont typées). */
export type SchemaJson = {
  type?: string;
  description?: string;
  default?: unknown;
  enum?: (string | number)[];
  const?: unknown;
  minimum?: number;
  maximum?: number;
  exclusiveMinimum?: number;
  properties?: Record<string, SchemaJson>;
  required?: string[];
  items?: SchemaJson;
  anyOf?: SchemaJson[];
  additionalProperties?: unknown;
};

export type Champ = {
  cle: string;
  libelle: string;
  aide?: string;
  genre: 'texte' | 'texte-long' | 'morceaux' | 'nombre' | 'case' | 'choix' | 'couleur' | 'liste-textes' | 'liste-objets' | 'objet';
  defaut?: unknown;
  /** Le champ peut être absent (l'objet « contour » par exemple : coché = présent). */
  facultatif: boolean;
  min?: number;
  max?: number;
  pas?: number;
  options?: (string | number)[];
  /** Sous-champs d'un objet ou des éléments d'une liste d'objets. */
  champs?: Champ[];
};

/** Libellés en bon français pour les noms de champs courants. */
const LIBELLES: Record<string, string> = {
  debut: 'Début (s)', duree: 'Durée (s)', piste: 'Piste', x: 'Position X (%)', y: 'Position Y (%)', echelle: 'Échelle',
  rotation: 'Rotation (°)', opacite: 'Opacité', texte: 'Texte', police: 'Police', taille: 'Taille', graisse: 'Graisse',
  italique: 'Italique', couleur: 'Couleur', alignement: 'Alignement', largeurMax: 'Largeur max. (%)', interligne: 'Interligne',
  espacement: 'Espacement des lettres', contour: 'Contour', ombre: 'Ombre', fond: 'Bandeau de fond', marge: 'Marge',
  arrondi: 'Arrondi', epaisseur: 'Épaisseur', flou: 'Flou', fichier: 'Fichier', largeur: 'Largeur', hauteur: 'Hauteur',
  ajustement: 'Ajustement', pleinEcran: 'Plein écran', pixelArt: 'Pixel art (sans lissage)', debutDansFichier: 'Début dans le fichier (s)',
  vitesse: 'Vitesse', intensite: 'Intensité', nom: 'Nom', volume: 'Volume', fonduEntree: 'Fondu d’entrée (s)', fonduSortie: 'Fondu de sortie (s)',
  nombre: 'Nombre', direction: 'Direction', opaciteFond: 'Opacité du fond', assombrir: 'Assombrir',
};

/** « largeurMax » → « Largeur max », pour les champs sans libellé prévu. */
export const libelleDepuisCle = (cle: string): string => {
  if (LIBELLES[cle]) return LIBELLES[cle];
  const mots = cle.replace(/([a-z])([A-Z0-9])/g, '$1 $2').toLowerCase();
  return mots.charAt(0).toUpperCase() + mots.slice(1);
};

const estCouleur = (cle: string, s: SchemaJson): boolean =>
  s.type === 'string' && (/couleur|color/i.test(cle) || /^Couleur/i.test(s.description ?? ''));

/** Transforme un morceau de schéma en champ de formulaire (null si on ne sait pas l'éditer). */
export const champDepuisSchema = (cle: string, s: SchemaJson, requis: boolean): Champ | null => {
  const base = { cle, libelle: libelleDepuisCle(cle), aide: s.description, defaut: s.default, facultatif: !requis && s.default === undefined };
  if (s.const !== undefined) return null;
  if (s.anyOf) {
    // Cas du texte : une chaîne OU une liste de morceaux colorés.
    const tableau = s.anyOf.find((a) => a.type === 'array');
    if (s.anyOf.some((a) => a.type === 'string') && tableau?.items?.properties?.texte) return { ...base, genre: 'morceaux' };
    return null;
  }
  if (s.enum) return { ...base, genre: 'choix', options: s.enum };
  switch (s.type) {
    case 'string':
      if (estCouleur(cle, s)) return { ...base, genre: 'couleur' };
      return { ...base, genre: cle === 'texte' || cle === 'question' ? 'texte-long' : 'texte' };
    case 'boolean':
      return { ...base, genre: 'case' };
    case 'number':
    case 'integer': {
      const min = s.minimum ?? s.exclusiveMinimum;
      const max = s.maximum !== undefined && s.maximum < 1e9 ? s.maximum : undefined;
      const petit = max !== undefined && min !== undefined && max - min <= 2;
      return { ...base, genre: 'nombre', min, max, pas: s.type === 'integer' ? 1 : petit ? 0.01 : 1 };
    }
    case 'array':
      if (s.items?.type === 'string') return { ...base, genre: 'liste-textes' };
      if (s.items?.type === 'object' && s.items.properties) return { ...base, genre: 'liste-objets', champs: champsDepuisSchema(s.items) };
      return null;
    case 'object':
      if (!s.properties) return null; // dictionnaire libre (parFormat, réglages bruts) : édité ailleurs
      return { ...base, genre: 'objet', champs: champsDepuisSchema(s) };
    default:
      return null;
  }
};

/** Champs d'un objet de schéma, dans l'ordre, sans ceux de `exclure`. */
export const champsDepuisSchema = (s: SchemaJson, exclure: string[] = []): Champ[] =>
  Object.entries(s.properties ?? {})
    .filter(([cle]) => !exclure.includes(cle))
    .map(([cle, sous]) => champDepuisSchema(cle, sous, (s.required ?? []).includes(cle)))
    .filter((c): c is Champ => c !== null);

/** Valeur affichée d'un champ : la valeur saisie, sinon la valeur par défaut. */
export const valeurAffichee = (champ: Champ, valeurs: Record<string, unknown>): unknown =>
  valeurs[champ.cle] !== undefined ? valeurs[champ.cle] : champ.defaut;

/**
 * Valeur à enregistrer après une saisie : on retire le champ (undefined) s'il revient à sa
 * valeur par défaut, pour garder un fichier de projet court.
 */
export const valeurAEnregistrer = (champ: Champ, valeur: unknown): unknown =>
  champ.defaut !== undefined && JSON.stringify(valeur) === JSON.stringify(champ.defaut) ? undefined : valeur;

/** Lit un nombre saisi au clavier (virgule française acceptée) et le borne. */
export const lireNombre = (texte: string, champ: Pick<Champ, 'min' | 'max'>): number | null => {
  const n = Number(texte.replace(',', '.').trim());
  if (texte.trim() === '' || !Number.isFinite(n)) return null;
  return Math.min(champ.max ?? Infinity, Math.max(champ.min ?? -Infinity, n));
};

/**
 * Range une valeur dans un objet de réglages, sans toucher à l'original ; `undefined` retire la
 * clé (le réglage reprend sa valeur par défaut).
 */
export const avecValeur = <T extends Record<string, unknown>>(objet: T, cle: string, valeur: unknown): T => {
  const suivant: Record<string, unknown> = { ...objet, [cle]: valeur };
  if (valeur === undefined) delete suivant[cle];
  return suivant as T;
};
