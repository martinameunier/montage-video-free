/**
 * Vidéos d'aperçu des effets : quelques secondes qui montrent chaque effet en mouvement
 * (le nom de l'effet sur un texte et une image de démonstration).
 *
 * Elles sont calculées à la demande, la première fois qu'on les regarde, puis gardées dans
 * « .cache/videos-effets » du dossier de travail. Le nom de chaque fichier contient une
 * empreinte du moteur : quand un effet est ajouté ou modifié (nouveau moteur préparé), les
 * vidéos sont recalculées et les anciennes effacées. Ce dossier appartient au logiciel : on
 * peut le supprimer sans rien perdre.
 *
 * Une seule vidéo est calculée à la fois, pour ne pas ralentir l'ordinateur.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { trouverFiche } from '../remotion/effets/registre.ts';
import type { ModeleFormat } from '../remotion/projet/format.ts';
import { dureeVideoDemonstration, projetDemonstration } from '../remotion/projet/demonstration.ts';
import { concurrence } from './export.ts';

/** Échelle des vidéos d'aperçu : un tiers (360 × 640 en vertical), petites et rapides. */
export const ECHELLE_VIDEO = 1 / 3;

/**
 * Empreinte du moteur préparé : change dès qu'un effet (ou tout autre code du moteur) change.
 * Calculée à partir des fichiers JavaScript du dossier build/moteur.
 */
export const empreinteMoteur = (moteur: string): string => {
  const hachage = createHash('sha1');
  for (const f of fs.readdirSync(moteur).filter((n) => n.endsWith('.js')).sort()) {
    hachage.update(f);
    hachage.update(fs.readFileSync(path.join(moteur, f)));
  }
  return hachage.digest('hex').slice(0, 12);
};

/** Nom du fichier d'une vidéo d'aperçu : « neige--vertical--3fa2b1c9d0e4.mp4 ». */
export const nomVideo = (id: string, modele: ModeleFormat, empreinte: string): string => `${id}--${modele}--${empreinte}.mp4`;

/** Vrai si ce fichier est une vidéo d'aperçu d'une ancienne version du moteur. */
export const estPerimee = (fichier: string, empreinte: string): boolean => fichier.endsWith('.mp4') && !fichier.endsWith(`--${empreinte}.mp4`);

export type OptionsVideosEffets = {
  /** Dossier du moteur préparé (build/moteur). */
  moteur: string;
  /** Dossier du cache (dans le dossier de travail). */
  dossier: string;
  /** Adresse des médias pour le moteur, comme pour les exports. */
  baseMedias: string;
  /** Fonction de calcul d'une vidéo (remplaçable dans les tests). */
  calculer?: (projet: unknown, sortie: string) => Promise<void>;
};

export const creerVideosEffets = ({ moteur, dossier, baseMedias, calculer }: OptionsVideosEffets) => {
  const empreinte = empreinteMoteur(moteur);
  const navigateur = process.env.NAVIGATEUR || null;
  fs.mkdirSync(dossier, { recursive: true });

  // Ménage : les vidéos d'une ancienne version du moteur ne servent plus.
  for (const f of fs.readdirSync(dossier)) if (estPerimee(f, empreinte)) fs.rmSync(path.join(dossier, f), { force: true });

  /** Calcul réel par Remotion : MP4 H.264 sans son, au tiers de la taille. */
  const calculerAvecRemotion = async (projet: unknown, sortie: string) => {
    const inputProps = { projet, baseMedias };
    const composition = await selectComposition({ serveUrl: moteur, id: 'Projet', inputProps, browserExecutable: navigateur });
    await renderMedia({
      composition,
      serveUrl: moteur,
      inputProps,
      codec: 'h264',
      crf: 26,
      scale: ECHELLE_VIDEO,
      muted: true,
      outputLocation: sortie,
      browserExecutable: navigateur,
      concurrency: concurrence(),
    });
  };
  const calcul = calculer ?? calculerAvecRemotion;

  /** Calculs en cours ou en attente, pour ne jamais calculer deux fois la même vidéo. */
  const enCours = new Map<string, Promise<string>>();
  /** File d'attente : une seule vidéo calculée à la fois. */
  let file: Promise<unknown> = Promise.resolve();

  /** Chemin de la vidéo si elle est déjà prête, sinon null. */
  const prete = (id: string, modele: ModeleFormat): string | null => {
    const chemin = path.join(dossier, nomVideo(id, modele, empreinte));
    return fs.existsSync(chemin) ? chemin : null;
  };

  /**
   * Renvoie le chemin de la vidéo d'aperçu de l'effet, en la calculant si besoin.
   * Lève une erreur si l'effet n'existe pas.
   */
  const obtenir = (id: string, modele: ModeleFormat = 'vertical'): Promise<string> => {
    if (!trouverFiche(id)) return Promise.reject(new Error(`Effet inconnu : « ${id} ».`));
    const deja = prete(id, modele);
    if (deja) return Promise.resolve(deja);
    const cle = `${id}--${modele}`;
    const attente = enCours.get(cle);
    if (attente) return attente;

    const chemin = path.join(dossier, nomVideo(id, modele, empreinte));
    const travail = file.then(async () => {
      const projet = projetDemonstration(id, dureeVideoDemonstration(id), { modele });
      // On écrit d'abord dans un fichier temporaire : une vidéo à moitié calculée n'est jamais servie.
      const temporaire = `${chemin}.partiel.mp4`;
      try {
        await calcul(projet, temporaire);
        fs.renameSync(temporaire, chemin);
        return chemin;
      } finally {
        fs.rmSync(temporaire, { force: true });
        enCours.delete(cle);
      }
    });
    file = travail.catch(() => {});
    enCours.set(cle, travail);
    return travail;
  };

  return { empreinte, prete, obtenir };
};

export type VideosEffets = ReturnType<typeof creerVideosEffets>;
