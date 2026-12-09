/**
 * Où ranger les fichiers de l'utilisateur, d'après les variables d'environnement (fichier .env
 * à la racine du logiciel, ou Docker).
 */
import path from 'node:path';

/**
 * Dossier de travail (projets, médias) : DONNEES (Docker), sinon MONTAGE_DOSSIER (fichier .env
 * de l'installation), sinon « donnees » dans le dossier du code (développement).
 */
export const dossierTravail = (env: NodeJS.ProcessEnv, dossierCode: string): string =>
  path.resolve(env.DONNEES || env.MONTAGE_DOSSIER || path.join(dossierCode, 'donnees'));

/**
 * Dossier des vidéos exportées : MONTAGE_EXPORTS s'il est réglé ; sinon, dans Docker, le dossier
 * « exports » du dossier de travail (seul dossier partagé avec l'ordinateur) ; sinon le dossier
 * « exports » à la racine du logiciel, à côté des dossiers Windows, Mac et Linux.
 */
export const dossierExports = (env: NodeJS.ProcessEnv, dossierCode: string): string => {
  if (env.MONTAGE_EXPORTS) return path.resolve(env.MONTAGE_EXPORTS);
  if (env.DONNEES) return path.resolve(env.DONNEES, 'exports');
  return path.resolve(dossierCode, '..', 'exports');
};
