/**
 * Bibliothèque de médias : photos, musiques et vidéos rangées dans le dossier « medias ».
 *
 *   medias/images/     PNG, JPG, WEBP, GIF
 *   medias/musiques/   MP3, WAV, OGG, M4A, AAC, FLAC
 *   medias/videos/     MP4, MOV, WEBM, MKV
 *
 * Un fichier n'est jamais écrasé : « photo.png » devient « photo (2).png » si le nom est pris.
 * L'interface et le serveur MCP utilisent tous deux ce module.
 */
import fs from 'node:fs';
import path from 'node:path';

export const TYPES = {
  images: ['.png', '.jpg', '.jpeg', '.webp', '.gif'],
  musiques: ['.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac'],
  videos: ['.mp4', '.mov', '.webm', '.mkv'],
} as const;

export type TypeMedia = keyof typeof TYPES;

/** Taille maximale d'un fichier importé : 1 Go. */
export const TAILLE_MAX = 1024 * 1024 * 1024;

/** Description d'un média, commune à l'interface et au MCP. */
export type Media = {
  type: TypeMedia;
  nom: string;
  /** Chemin relatif au dossier de travail, par exemple « medias/images/portrait.png ». */
  chemin: string;
  /** Taille en octets. */
  taille: number;
  /** Date d'ajout (ISO 8601). */
  ajoute?: string;
};

/** Renvoie le type d'un fichier d'après son extension, ou null s'il n'est pas accepté. */
export const typeDepuisNom = (nom: string): TypeMedia | null => {
  const ext = path.extname(nom).toLowerCase();
  const types = Object.keys(TYPES) as TypeMedia[];
  return types.find((t) => (TYPES[t] as readonly string[]).includes(ext)) ?? null;
};

/**
 * Rend un nom de fichier sûr : jamais de dossier (donc pas de « ../ »), pas de caractères
 * interdits sous Windows, pas de point en tête, 150 caractères au plus.
 */
export const nettoyerNom = (nom: unknown): string => {
  const base = String(nom ?? '').normalize('NFC').replace(/\\/g, '/').split('/').pop() ?? '';
  // eslint-disable-next-line no-control-regex
  const propre = base.replace(/[<>:"|?*\u0000-\u001f]/g, '_').replace(/^\.+/, '').trim();
  return propre.slice(0, 150);
};

/** Crée la bibliothèque pour un dossier donné (le dossier « medias » du dossier de travail). */
/** `signaler` est appelé après chaque import (l'éditeur ouvert rafraîchit alors sa liste). */
export const creerMedias = (dossierMedias: string, signaler: () => void = () => {}) => {
  for (const t of Object.keys(TYPES)) fs.mkdirSync(path.join(dossierMedias, t), { recursive: true });

  /** Trouve un nom libre : « photo.png », puis « photo (2).png », etc. */
  const nomLibre = (type: TypeMedia, nom: string): string => {
    const ext = path.extname(nom);
    const base = nom.slice(0, nom.length - ext.length);
    let candidat = nom;
    for (let i = 2; fs.existsSync(path.join(dossierMedias, type, candidat)); i++) candidat = `${base} (${i})${ext}`;
    return candidat;
  };

  /** Enregistre un fichier. Lève une erreur au message lisible si le fichier est refusé. */
  const enregistrer = (nomDemande: unknown, contenu: Buffer): Media => {
    const nom = nettoyerNom(nomDemande);
    if (!nom) throw new Error('Nom de fichier manquant.');
    const type = typeDepuisNom(nom);
    if (!type) {
      const acceptes = Object.values(TYPES).flat().join(', ');
      throw new Error(`Type de fichier non pris en charge (${path.extname(nom) || 'sans extension'}). Acceptés : ${acceptes}.`);
    }
    if (!contenu || contenu.length === 0) throw new Error('Fichier vide.');
    if (contenu.length > TAILLE_MAX) throw new Error('Fichier trop gros (1 Go au plus).');
    const final = nomLibre(type, nom);
    fs.writeFileSync(path.join(dossierMedias, type, final), contenu);
    signaler();
    return { type, nom: final, chemin: `medias/${type}/${final}`, taille: contenu.length };
  };

  /** Liste les médias, des plus récents aux plus anciens. */
  const lister = (typeFiltre?: TypeMedia): Media[] =>
    (Object.keys(TYPES) as TypeMedia[])
      .filter((t) => !typeFiltre || t === typeFiltre)
      .flatMap((type) =>
        fs
          .readdirSync(path.join(dossierMedias, type), { withFileTypes: true })
          .filter((e) => e.isFile() && typeDepuisNom(e.name) === type)
          .map((e) => {
            const stat = fs.statSync(path.join(dossierMedias, type, e.name));
            return { type, nom: e.name, chemin: `medias/${type}/${e.name}`, taille: stat.size, ajoute: stat.mtime.toISOString() };
          }),
      )
      .sort((a, b) => b.ajoute.localeCompare(a.ajoute));

  return { enregistrer, lister };
};

export type Medias = ReturnType<typeof creerMedias>;
