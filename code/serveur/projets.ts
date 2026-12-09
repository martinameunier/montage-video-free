/**
 * Projets de vidéo : un fichier JSON par projet dans le dossier « projets ».
 *
 * Toute écriture passe par `verifierProjet` : un projet enregistré est toujours valide.
 * Avant chaque modification, l'ancienne version est copiée dans « projets/.sauvegardes »
 * (les 20 dernières par projet), pour pouvoir revenir en arrière. Les enregistrements
 * automatiques de l'éditeur n'en font qu'une toutes les 2 minutes.
 */
import fs from 'node:fs';
import path from 'node:path';
import { mediasUtilises, problemesEnTexte, verifierProjet } from '../remotion/projet/verifier.ts';
import type { Projet, ProjetSaisi } from '../remotion/projet/schema.ts';

/** Nombre de sauvegardes gardées par projet. */
const SAUVEGARDES_MAX = 20;

/**
 * L'éditeur enregistre tout seul après chaque changement : pour ces enregistrements
 * « automatiques », une seule sauvegarde par tranche de 2 minutes, sinon les 20 sauvegardes ne
 * couvriraient que quelques minutes de travail.
 */
export const ECART_SAUVEGARDES_AUTO = 2 * 60 * 1000;

export type ResumeProjet = { id: string; nom: string; serie: string | null; duree: number; elements: number; modifie: string };

/** Erreur dont le message peut être montré tel quel à l’utilisateur ou à Claude. */
export class ErreurProjet extends Error {}

/**
 * Transforme un nom de projet en identifiant utilisable comme nom de fichier :
 * « Quiz : chapitre 1 ! » → « quiz-chapitre-1 ».
 */
export const identifiantDepuisNom = (nom: string): string =>
  nom
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'projet';

/** Un identifiant reçu de l'extérieur doit rester un simple nom (pas de « ../ »). */
const verifierIdentifiant = (id: string): string => {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) throw new ErreurProjet(`Identifiant de projet invalide : « ${id} ».`);
  return id;
};

/** Lève une erreur lisible si le projet n'est pas valide ; sinon renvoie le projet complété. */
const exigerValide = (donnees: unknown): Projet => {
  const r = verifierProjet(donnees);
  if (!r.ok) throw new ErreurProjet(`Projet invalide :\n${problemesEnTexte(r.problemes)}`);
  return r.projet;
};

/**
 * `signaler` est appelé après chaque enregistrement d'un projet existant, avec l'auteur de
 * l'enregistrement (voir serveur/annonces.ts) : l'éditeur ouvert se met ainsi à jour.
 */
export const creerProjets = (dossier: string, dossierDonnees: string, signaler: (id: string, auteur: string | null) => void = () => {}) => {
  const dossierSauvegardes = path.join(dossier, '.sauvegardes');
  fs.mkdirSync(dossierSauvegardes, { recursive: true });

  const chemin = (id: string) => path.join(dossier, `${verifierIdentifiant(id)}.json`);
  const existe = (id: string) => fs.existsSync(chemin(id));

  /** Copie la version actuelle avant de la remplacer, puis ne garde que les plus récentes. */
  const sauvegarder = (id: string) => {
    if (!existe(id)) return;
    const horo = new Date().toISOString().replace(/[:.]/g, '-');
    // Numéro ajouté si deux sauvegardes tombent dans la même milliseconde : aucune ne doit en écraser une autre.
    let cible = path.join(dossierSauvegardes, `${id}--${horo}.json`);
    for (let n = 2; fs.existsSync(cible); n++) cible = path.join(dossierSauvegardes, `${id}--${horo}-${n}.json`);
    fs.copyFileSync(chemin(id), cible);
    const anciennes = fs
      .readdirSync(dossierSauvegardes)
      .filter((f) => f.startsWith(`${id}--`))
      .sort()
      .reverse();
    for (const f of anciennes.slice(SAUVEGARDES_MAX)) fs.rmSync(path.join(dossierSauvegardes, f));
  };

  /** Vrai si la dernière sauvegarde de ce projet a moins de `ecart` millisecondes. */
  const sauvegardeRecente = (id: string, ecart: number): boolean =>
    fs
      .readdirSync(dossierSauvegardes)
      .filter((f) => f.startsWith(`${id}--`))
      .some((f) => Date.now() - fs.statSync(path.join(dossierSauvegardes, f)).mtimeMs < ecart);

  const ecrire = (id: string, projet: ProjetSaisi) => {
    fs.writeFileSync(chemin(id), `${JSON.stringify(projet, null, 2)}\n`, 'utf8');
  };

  /** Lit un projet tel qu'il est écrit dans le fichier (sans valeurs par défaut ajoutées). */
  const lire = (id: string): ProjetSaisi => {
    if (!existe(id)) throw new ErreurProjet(`Projet introuvable : « ${id} ».`);
    try {
      return JSON.parse(fs.readFileSync(chemin(id), 'utf8')) as ProjetSaisi;
    } catch (e) {
      throw new ErreurProjet(`Le fichier du projet « ${id} » est illisible : ${(e as Error).message}`);
    }
  };

  /** Lit un projet et le complète avec les valeurs par défaut (pour le rendu). */
  const lireComplet = (id: string): Projet => exigerValide(lire(id));

  const lister = (): ResumeProjet[] =>
    fs
      .readdirSync(dossier)
      .filter((f) => f.endsWith('.json'))
      .flatMap((f) => {
        const id = f.slice(0, -5);
        try {
          const p = lire(id);
          return [{
            id,
            nom: p.nom,
            serie: p.serie ?? null,
            duree: p.duree,
            elements: p.elements?.length ?? 0,
            modifie: fs.statSync(chemin(id)).mtime.toISOString(),
          }];
        } catch {
          return []; // Un fichier abîmé ne doit pas empêcher de voir les autres.
        }
      })
      .sort((a, b) => b.modifie.localeCompare(a.modifie));

  /** Crée un nouveau projet. Ne remplace jamais un projet existant : « quiz-2 » si « quiz » existe. */
  const creer = (projet: ProjetSaisi): { id: string; projet: ProjetSaisi } => {
    exigerValide(projet);
    const base = identifiantDepuisNom(projet.nom);
    let id = base;
    for (let n = 2; existe(id); n++) id = `${base}-${n}`;
    ecrire(id, projet);
    return { id, projet };
  };

  /**
   * Remplace un projet existant par une nouvelle version (validée, ancienne version sauvegardée).
   * `automatique` : enregistrement automatique de l'éditeur (sauvegardes espacées).
   * `auteur` : onglet de l'éditeur qui enregistre (absent pour le MCP).
   */
  const enregistrer = (id: string, projet: ProjetSaisi, options: { automatique?: boolean; auteur?: string } = {}): ProjetSaisi => {
    if (!existe(id)) throw new ErreurProjet(`Projet introuvable : « ${id} ».`);
    exigerValide(projet);
    if (!options.automatique || !sauvegardeRecente(id, ECART_SAUVEGARDES_AUTO)) sauvegarder(id);
    ecrire(id, projet);
    signaler(id, options.auteur ?? null);
    return projet;
  };

  /** Applique une modification au projet (fonction qui reçoit une copie et la renvoie modifiée). */
  const modifier = (id: string, changement: (p: ProjetSaisi) => ProjetSaisi): ProjetSaisi =>
    enregistrer(id, changement(structuredClone(lire(id))));

  const ajouterElement = (id: string, element: NonNullable<ProjetSaisi['elements']>[number]): ProjetSaisi =>
    modifier(id, (p) => {
      const elements = p.elements ?? [];
      if (elements.some((e) => e.id === element.id)) throw new ErreurProjet(`Un élément « ${element.id} » existe déjà.`);
      return { ...p, elements: [...elements, element] };
    });

  /** Modifie un élément : les champs donnés remplacent les anciens, les autres sont gardés. */
  const modifierElement = (id: string, idElement: string, changements: Record<string, unknown>): ProjetSaisi =>
    modifier(id, (p) => {
      const elements = p.elements ?? [];
      const i = elements.findIndex((e) => e.id === idElement);
      if (i < 0) throw new ErreurProjet(`Élément introuvable : « ${idElement} ».`);
      const copie = [...elements];
      copie[i] = { ...elements[i], ...changements } as (typeof elements)[number];
      return { ...p, elements: copie };
    });

  const supprimerElement = (id: string, idElement: string): ProjetSaisi =>
    modifier(id, (p) => {
      const elements = p.elements ?? [];
      if (!elements.some((e) => e.id === idElement)) throw new ErreurProjet(`Élément introuvable : « ${idElement} ».`);
      return { ...p, elements: elements.filter((e) => e.id !== idElement) };
    });

  /** Liste les médias utilisés par le projet qui n'existent pas dans le dossier de travail. */
  const mediasManquants = (projet: Projet): string[] =>
    mediasUtilises(projet).filter((f) => {
      const complet = path.resolve(dossierDonnees, f);
      return !complet.startsWith(path.resolve(dossierDonnees) + path.sep) || !fs.existsSync(complet);
    });

  return { lister, lire, lireComplet, creer, enregistrer, modifier, ajouterElement, modifierElement, supprimerElement, mediasManquants, existe };
};

export type Projets = ReturnType<typeof creerProjets>;
