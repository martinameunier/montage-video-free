// Repère, dans un texte, ce qui ressemble à une donnée personnelle ou privée : adresse e-mail,
// lien vers une session d'assistant, chemin d'un dossier personnel, fichier de secrets.
// Sert au script copie-publique.ts, avant de publier le logiciel. Fonctions pures, testées.

/** Un motif à repérer et la raison, en français. */
type Motif = { motif: RegExp; raison: string };

const MOTIFS: Motif[] = [
  { motif: /[A-Za-z0-9._%+-]+@(?!example\.)[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, raison: 'adresse e-mail' },
  { motif: /claude\.ai\/(code|chat|project)\/[\w?=&\/-]+/g, raison: 'lien vers une session ou un projet Claude' },
  { motif: /Claude-Session:|Co-Authored-By:/g, raison: 'ligne de signature de commit' },
  { motif: /\/(home|Users)\/(?!user\b|utilisateur\b|\$USER)[a-z][\w.-]+/g, raison: 'chemin d’un dossier personnel (Linux ou Mac)' },
  { motif: /[A-Z]:\\{1,2}Users\\{1,2}(?!Utilisateur\b|Public\b)[\w.-]+/g, raison: 'chemin d’un dossier personnel (Windows)' },
  { motif: /DESKTOP-[A-Z0-9]{5,}/g, raison: 'nom d’ordinateur Windows' },
  { motif: /(ghp|github_pat|sk-ant|sk)-?_?[A-Za-z0-9]{20,}/g, raison: 'clé ou jeton secret' },
];

/** Fichiers qui ne doivent jamais être publiés. */
const FICHIERS_INTERDITS = [/(^|\/)\.env$/, /\.pem$/, /\.key$/, /\.crt$/, /(^|\/)donnees\//, /(^|\/)\.claude\/settings\.local\.json$/];

export type Alerte = { fichier: string; ligne: number; raison: string; extrait: string };

/** Vrai si ce fichier ne doit jamais être publié (secrets, données de l'utilisateur). */
export const fichierInterdit = (chemin: string): boolean => FICHIERS_INTERDITS.some((m) => m.test(chemin));

/** Liste les passages suspects d'un fichier texte. */
export const reperer = (fichier: string, texte: string): Alerte[] =>
  texte.split('\n').flatMap((contenu, i) =>
    MOTIFS.flatMap(({ motif, raison }) =>
      [...contenu.matchAll(motif)].map((m) => ({ fichier, ligne: i + 1, raison, extrait: m[0] })),
    ),
  );
