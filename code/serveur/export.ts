/**
 * Exports en arrière-plan : calcul des images par le moteur Remotion, puis assemblage en MP4.
 *
 * Un export rend la main tout de suite et avance en tâche de fond. L'interface et le
 * serveur MCP suivent sa progression grâce à l'objet `Travail`.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { renderFrames, renderStill, selectComposition } from '@remotion/renderer';
import { assembler, detecterEncodeur, libelleEncodeur, type Encodeur, type MusiqueAssemblage } from './encodage.ts';

/** État d'un export, mis à jour pendant qu'il avance. */
export type Travail = {
  id: string;
  etat: 'en cours' | 'terminé' | 'erreur';
  /** Étape en cours, en français (« calcul des images », « assemblage du MP4 »…). */
  etape: string;
  /** Pourcentage de 0 à 100. */
  progression: number;
  /** Nom du MP4 dans le dossier exports, une fois terminé. */
  fichier: string | null;
  erreur: string | null;
  encodeur: Encodeur | null;
  /** Durée de l'export en secondes, une fois terminé. */
  duree: number | null;
  debut: number;
};

export type OptionsExport = {
  /** Dossier du moteur préparé (build/moteur). */
  moteur: string;
  /** Dossier où écrire le MP4. */
  dossierExports: string;
  /** Identifiant de la composition Remotion, par exemple « VideoTest ». */
  composition: string;
  /** Réglages passés à la composition. */
  inputProps?: Record<string, unknown>;
  /** Début du nom du fichier ; la date et l'heure sont ajoutées. */
  nomFichier: string;
  /** Musique ajoutée à l'assemblage (chemin absolu du fichier et réglages). */
  musique?: MusiqueAssemblage | null;
};

const travaux = new Map<string, Travail>();

/** Chemin d'un navigateur déjà installé (facultatif) ; sinon Remotion utilise le sien. */
const navigateur = process.env.NAVIGATEUR || null;

/**
 * Nombre d'images calculées en même temps (variable CONCURRENCE). Par défaut, Remotion choisit
 * selon le processeur. Une valeur basse (2 ou 3) ménage la mémoire d'un petit ordinateur.
 */
export const concurrence = (valeur = process.env.CONCURRENCE): number | null => {
  const n = Number(valeur);
  return Number.isInteger(n) && n > 0 ? n : null;
};

/** Date et heure pour les noms de fichiers : 2026-12-07-09-16-48. */
export const horodatage = (date = new Date()): string => date.toISOString().slice(0, 19).replace(/[:T]/g, '-');

/**
 * Renomme les images produites en image-00001.jpeg, image-00002.jpeg… dans l'ordre des numéros,
 * quel que soit le nommage choisi par Remotion. Renvoie le motif à donner à FFmpeg.
 */
export const normaliserImages = (dossier: string): string => {
  const fichiers = fs.readdirSync(dossier).filter((f) => /\.(jpe?g|png)$/i.test(f));
  const numero = (f: string) => Number(f.match(/(\d+)\.\w+$/)?.[1] ?? 0);
  fichiers.sort((a, b) => numero(a) - numero(b));
  const ext = path.extname(fichiers[0] ?? '.jpeg');
  fichiers.forEach((f, i) =>
    fs.renameSync(path.join(dossier, f), path.join(dossier, `image-${String(i + 1).padStart(5, '0')}${ext}`)),
  );
  return `image-%05d${ext}`;
};

/** Lance un export et renvoie tout de suite l'objet de suivi. */
export const lancerExport = ({ moteur, dossierExports, composition, inputProps = {}, nomFichier, musique = null }: OptionsExport): Travail => {
  const travail: Travail = {
    id: randomUUID(), etat: 'en cours', etape: 'préparation', progression: 0,
    fichier: null, erreur: null, encodeur: null, duree: null, debut: Date.now(),
  };
  travaux.set(travail.id, travail);

  void (async () => {
    const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'export-'));
    try {
      const { encodeur } = await detecterEncodeur();
      const props = { ...inputProps, encodeur: libelleEncodeur(encodeur) };
      const comp = await selectComposition({ serveUrl: moteur, id: composition, inputProps: props, browserExecutable: navigateur });

      // 1. Calcul de toutes les images par le moteur (90 % de la barre).
      travail.etape = 'calcul des images';
      await renderFrames({
        composition: comp,
        serveUrl: moteur,
        inputProps: props,
        outputDir: temp,
        imageFormat: 'jpeg',
        jpegQuality: 92,
        browserExecutable: navigateur,
        concurrency: concurrence(),
        onStart: () => {},
        onFrameUpdate: (faites) => {
          travail.progression = Math.round((faites / comp.durationInFrames) * 90);
        },
      });

      // 2. Assemblage en MP4. Si NVENC échoue en cours de route, on recommence avec le processeur.
      travail.etape = 'assemblage du MP4';
      const motif = normaliserImages(temp);
      fs.mkdirSync(dossierExports, { recursive: true });
      const fichier = `${nomFichier}-${horodatage()}.mp4`;
      const sortie = path.join(dossierExports, fichier);
      const commun = { dossierImages: temp, motif, sortie, fps: comp.fps, duree: comp.durationInFrames / comp.fps, audio: musique };
      try {
        await assembler({ ...commun, encodeur });
        travail.encodeur = encodeur;
      } catch (e) {
        if (encodeur === 'cpu') throw e;
        console.warn(`${libelleEncodeur(encodeur)} a échoué, nouvel essai avec le processeur :`, (e as Error).message);
        await assembler({ ...commun, encodeur: 'cpu' });
        travail.encodeur = 'cpu';
      }

      travail.fichier = fichier;
      travail.progression = 100;
      travail.etat = 'terminé';
      travail.etape = 'terminé';
      travail.duree = Math.round((Date.now() - travail.debut) / 100) / 10;
    } catch (e) {
      travail.etat = 'erreur';
      travail.erreur = (e as Error).message;
      console.error(e);
    } finally {
      fs.rmSync(temp, { recursive: true, force: true });
    }
  })();

  return travail;
};

/** Renvoie un export par son identifiant, ou null s'il est inconnu. */
export const lireTravail = (id: string): Travail | null => travaux.get(id) ?? null;

/** Attend la fin d'un export (utile pour le MCP, qui répond une fois le fichier prêt). */
export const attendreFin = async (travail: Travail, intervalleMs = 500): Promise<Travail> => {
  while (travail.etat === 'en cours') await new Promise((r) => setTimeout(r, intervalleMs));
  return travail;
};

export type OptionsApercu = {
  moteur: string;
  composition: string;
  inputProps?: Record<string, unknown>;
  /** Moment à montrer, en secondes depuis le début. */
  seconde: number;
  /** Réduction de la taille (0,5 = 540 × 960), pour un aperçu plus léger. */
  echelle?: number;
};

/** Calcule une seule image de la vidéo et la renvoie en PNG (aperçu pour l'interface et le MCP). */
export const calculerApercu = async ({ moteur, composition, inputProps = {}, seconde, echelle = 0.5 }: OptionsApercu): Promise<Buffer> => {
  const comp = await selectComposition({ serveUrl: moteur, id: composition, inputProps, browserExecutable: navigateur });
  const image = Math.min(comp.durationInFrames - 1, Math.max(0, Math.round(seconde * comp.fps)));
  const { buffer } = await renderStill({
    composition: comp,
    serveUrl: moteur,
    inputProps,
    frame: image,
    imageFormat: 'png',
    scale: echelle,
    browserExecutable: navigateur,
  });
  if (!buffer) throw new Error("Le moteur n'a pas renvoyé d'image.");
  return buffer;
};
