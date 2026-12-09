/**
 * Où trouver FFmpeg. Par ordre de préférence :
 * 1. la variable d'environnement FFMPEG, si elle est réglée ;
 * 2. le FFmpeg fourni avec Remotion (paquet « compositeur » propre à chaque système), installé
 *    par npm avec le reste : aucune installation à faire, et il sait utiliser NVENC (cartes
 *    NVIDIA) et VideoToolbox (Mac) ;
 * 3. « ffmpeg » dans le PATH.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

/** Paquets du compositeur Remotion possibles pour un système et un processeur, du plus probable au moins probable. */
export const paquetsCompositeur = (systeme: string, processeur: string): string[] => {
  if (systeme === 'win32') return [`@remotion/compositor-win32-${processeur}-msvc`];
  if (systeme === 'darwin') return [`@remotion/compositor-darwin-${processeur}`];
  return [`@remotion/compositor-linux-${processeur}-gnu`, `@remotion/compositor-linux-${processeur}-musl`];
};

/** Chemin du FFmpeg de Remotion, ou null s'il n'est pas installé. */
const ffmpegDeRemotion = (): string | null => {
  const require = createRequire(import.meta.url);
  const nom = process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg';
  for (const paquet of paquetsCompositeur(process.platform, process.arch)) {
    try {
      const chemin = path.join(path.dirname(require.resolve(`${paquet}/package.json`)), nom);
      if (fs.existsSync(chemin)) return chemin;
    } catch {
      // paquet absent : on essaie le suivant
    }
  }
  return null;
};

/** Programme FFmpeg à utiliser. */
export const FFMPEG = process.env.FFMPEG || ffmpegDeRemotion() || 'ffmpeg';

/**
 * Variables d'environnement pour lancer FFmpeg. Sur Mac, le FFmpeg de Remotion cherche ses
 * bibliothèques (libavdevice.dylib…) à côté du programme seulement si DYLD_LIBRARY_PATH
 * désigne son dossier (Remotion fait de même). Ailleurs, rien à changer.
 */
export const environnementFfmpeg = (programme: string, systeme: string, env: NodeJS.ProcessEnv): NodeJS.ProcessEnv => {
  const dossier = path.dirname(programme);
  if (systeme !== 'darwin' || dossier === '.') return env;
  return { ...env, DYLD_LIBRARY_PATH: [dossier, env.DYLD_LIBRARY_PATH].filter(Boolean).join(':') };
};
