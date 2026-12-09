/**
 * Assemblage des images en MP4 avec FFmpeg.
 *
 * Le moteur Remotion calcule les images (fichiers JPEG) ; ce module les assemble en vidéo :
 * - avec l'encodeur de la carte NVIDIA (NVENC) s'il fonctionne ;
 * - sur Mac, avec l'encodeur de la puce Apple (VideoToolbox) ;
 * - sinon avec le processeur (x264), qui marche partout.
 *
 * La détection se fait par un vrai essai d'encodage : c'est le seul test fiable (une carte
 * peut être visible sans que son encodeur soit accessible, par exemple dans Docker).
 */
import { spawn } from 'node:child_process';
import { environnementFfmpeg, FFMPEG } from './ffmpeg.ts';

export type Encodeur = 'nvenc' | 'videotoolbox' | 'cpu';

/** Résultat de la détection : quel encodeur sera utilisé, et pourquoi. */
export type EtatEncodeur = {
  encodeur: Encodeur;
  /** Nom lisible de l'encodeur, affiché dans l'interface. */
  libelle: string;
  /** Nom de la carte NVIDIA vue dans le conteneur, s'il y en a une. */
  carte: string | null;
  /** Explication en français, affichée dans l'interface. */
  detail: string;
};

type ResultatCommande = { code: number; texte: string };

/** Lance une commande et renvoie son code de retour et tout ce qu'elle a affiché. */
export const executer = (commande: string, args: string[]): Promise<ResultatCommande> =>
  new Promise((resolve) => {
    let texte = '';
    const enfant = spawn(commande, args, { env: environnementFfmpeg(commande, process.platform, process.env) });
    enfant.stdout.on('data', (d) => (texte += d));
    enfant.stderr.on('data', (d) => (texte += d));
    enfant.on('error', (e) => resolve({ code: -1, texte: String(e) }));
    enfant.on('close', (code) => resolve({ code: code ?? -1, texte }));
  });

/** Libellé lisible d'un encodeur. */
export const libelleEncodeur = (encodeur: Encodeur): string =>
  ({ nvenc: 'carte graphique (NVENC)', videotoolbox: 'puce Apple (VideoToolbox)', cpu: 'processeur' })[encodeur];

const etat = (encodeur: Encodeur, carte: string | null, detail: string): EtatEncodeur => ({ encodeur, libelle: libelleEncodeur(encodeur), carte, detail });

/** Dernières lignes utiles d'un message d'erreur de FFmpeg. */
const raisonCourte = (r: ResultatCommande | null): string =>
  (r?.texte ?? '').trim().split('\n').filter(Boolean).slice(-2).join(' ') || 'raison inconnue';

/**
 * Choisit l'encodeur à partir des résultats bruts des essais (null = essai non fait).
 * Fonction pure (sans effet de bord), donc facile à tester.
 */
export const choisirEncodeur = (
  forcer: string,
  carte: ResultatCommande,
  essaiNvenc: ResultatCommande | null,
  essaiVideotoolbox: ResultatCommande | null = null,
): EtatEncodeur => {
  const nomCarte = carte.code === 0 && carte.texte.trim() ? carte.texte.trim().split('\n')[0] : null;
  if (forcer === 'cpu') return etat('cpu', nomCarte, 'Processeur imposé par le réglage ENCODEUR=cpu.');
  if (essaiNvenc?.code === 0) return etat('nvenc', nomCarte, 'Encodeur NVENC de la carte graphique disponible.');
  if (essaiVideotoolbox?.code === 0) return etat('videotoolbox', null, 'Encodeur VideoToolbox de la puce Apple disponible.');
  if (essaiVideotoolbox) return etat('cpu', null, `VideoToolbox indisponible (${raisonCourte(essaiVideotoolbox)}) : export par le processeur.`);
  if (nomCarte) return etat('cpu', nomCarte, `Carte vue (${nomCarte}) mais NVENC indisponible : ${raisonCourte(essaiNvenc)}`);
  return etat('cpu', null, 'Aucune carte NVIDIA visible : export par le processeur.');
};

let etatMemorise: EtatEncodeur | null = null;

/** Petit essai d'encodage d'une demi-seconde d'image noire avec cet encodeur FFmpeg. */
const essayer = (encodeurFfmpeg: string) =>
  executer(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', 'nullsrc=s=1080x1920:r=30:d=0.5', '-vf', 'format=yuv420p', '-c:v', encodeurFfmpeg, '-f', 'null', '-']);

/** Détecte l'encodeur une seule fois par lancement du logiciel. */
export const detecterEncodeur = async (): Promise<EtatEncodeur> => {
  if (etatMemorise) return etatMemorise;
  const forcer = (process.env.ENCODEUR || 'auto').toLowerCase();
  const surMac = process.platform === 'darwin';
  const carte = surMac ? { code: 1, texte: '' } : await executer('nvidia-smi', ['--query-gpu=name,driver_version', '--format=csv,noheader']);
  const auto = forcer !== 'cpu';
  const essaiNvenc = auto && !surMac ? await essayer('h264_nvenc') : null;
  const essaiVideotoolbox = auto && surMac ? await essayer('h264_videotoolbox') : null;
  etatMemorise = choisirEncodeur(forcer, carte, essaiNvenc, essaiVideotoolbox);
  return etatMemorise;
};

/** Réglages de la musique ajoutée au moment de l'assemblage. */
export type MusiqueAssemblage = {
  /** Chemin du fichier audio. */
  fichier: string;
  /** Volume : 1 = inchangé, 0,5 = moitié, 2 = double. */
  volume?: number;
  /** À partir de quelle seconde du fichier commencer. */
  debutDansFichier?: number;
  /** Durées des fondus d'entrée et de sortie, en secondes. */
  fonduEntree?: number;
  fonduSortie?: number;
};

export type OptionsAssemblage = {
  /** Dossier contenant les images image-00001.jpeg, image-00002.jpeg, ... */
  dossierImages: string;
  /** Motif des noms d'images pour FFmpeg, par exemple « image-%05d.jpeg ». */
  motif: string;
  /** Chemin du MP4 à créer. */
  sortie: string;
  /** Images par seconde. */
  fps: number;
  encodeur: Encodeur;
  /** Durée exacte de la vidéo, en secondes (sert aux fondus et à couper la musique). */
  duree?: number;
  /** Musique facultative (chemin seul ou réglages complets) ; sans musique, on ajoute une piste silencieuse. */
  audio?: string | MusiqueAssemblage | null;
};

/** Arrondit à la milliseconde, pour des arguments FFmpeg lisibles. */
const ms = (n: number): string => String(Math.round(n * 1000) / 1000);

/**
 * Filtre audio FFmpeg : volume et fondus, puis silence ajouté à la fin si la musique est trop
 * courte. Les fondus sont écrits comme un volume qui varie avec le temps (t), parce que le
 * FFmpeg fourni avec Remotion n'a pas le filtre « afade ». Fonction pure, testée unitairement.
 */
export const filtreAudio = (musique: MusiqueAssemblage, duree: number | undefined): string => {
  const facteurs: string[] = [];
  const volume = musique.volume ?? 1;
  if (volume !== 1) facteurs.push(ms(volume));
  // Fondu d'entrée : de 0 à 1 pendant les premières secondes.
  if (musique.fonduEntree && musique.fonduEntree > 0) facteurs.push(`min(1,t/${ms(musique.fonduEntree)})`);
  // Fondu de sortie : de 1 à 0 pendant les dernières secondes.
  if (duree && musique.fonduSortie && musique.fonduSortie > 0) {
    const d = Math.min(musique.fonduSortie, duree);
    facteurs.push(`max(0,min(1,(${ms(duree)}-t)/${ms(d)}))`);
  }
  if (!facteurs.length) return 'apad';
  // Un volume fixe se calcule une fois ; un fondu se recalcule à chaque morceau de son.
  const avecFondu = facteurs.length > (volume !== 1 ? 1 : 0);
  return `volume='${facteurs.join('*')}'${avecFondu ? ':eval=frame' : ''},apad`;
};

/**
 * Construit la liste des arguments FFmpeg. Fonction pure, testée unitairement.
 * Qualité visée : quasi sans perte visible (CRF/CQ 18-19).
 */
export const argumentsFfmpeg = ({ dossierImages, motif, sortie, fps, encodeur, duree, audio = null }: OptionsAssemblage): string[] => {
  const video = {
    nvenc: ['-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', '19', '-b:v', '0'],
    // VideoToolbox ne règle pas la qualité comme x264 : un débit élevé garde une image nette.
    videotoolbox: ['-c:v', 'h264_videotoolbox', '-b:v', '16M', '-maxrate', '24M'],
    cpu: ['-c:v', 'libx264', '-preset', 'medium', '-crf', '18'],
  }[encodeur];
  const musique: MusiqueAssemblage | null = typeof audio === 'string' ? { fichier: audio } : audio;
  // Les réseaux sociaux acceptent mieux une vidéo qui a toujours une piste son.
  const entreeAudio = musique
    ? [...(musique.debutDansFichier ? ['-ss', ms(musique.debutDansFichier)] : []), '-i', musique.fichier]
    : ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo'];
  const traitementAudio = musique ? ['-af', filtreAudio(musique, duree)] : [];
  // Avec une durée connue, on coupe exactement ; sinon on s'arrête au flux le plus court.
  const fin = duree ? ['-t', ms(duree)] : ['-shortest'];
  return [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-framerate', String(fps), '-i', `${dossierImages}/${motif}`,
    ...entreeAudio,
    '-map', '0:v:0', '-map', '1:a:0',
    ...video,
    '-pix_fmt', 'yuv420p', '-r', String(fps),
    ...traitementAudio,
    '-c:a', 'aac', '-b:a', '192k', ...fin,
    '-movflags', '+faststart',
    sortie,
  ];
};

/** Assemble les images en MP4. Lève une erreur lisible si FFmpeg échoue. */
export const assembler = async (options: OptionsAssemblage): Promise<void> => {
  const r = await executer(FFMPEG, argumentsFfmpeg(options));
  if (r.code !== 0) throw new Error(`FFmpeg a échoué : ${r.texte.trim().slice(-500)}`);
};
