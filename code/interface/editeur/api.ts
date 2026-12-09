/**
 * Appels au serveur du logiciel (mêmes routes que celles décrites dans serveur/index.ts).
 * Chaque erreur renvoie le message en français du serveur.
 */
import type { ProjetSaisi } from '../../remotion/projet/schema.ts';

export type ResumeProjet = { id: string; nom: string; serie: string | null; duree: number; elements: number; modifie: string };
export type Media = { type: 'images' | 'musiques' | 'videos'; nom: string; chemin: string; taille: number; ajoute?: string };
export type Travail = { id: string; etat: 'en cours' | 'terminé' | 'erreur'; etape: string; progression: number; fichier: string | null; erreur: string | null };
export type Police = { nom: string; categorie: string; fichiers: { graisse: number; style: string }[] };

const lire = async <T,>(reponse: Response): Promise<T> => {
  const corps = await reponse.json().catch(() => ({}));
  if (!reponse.ok) throw new Error((corps as { erreur?: string }).erreur ?? `Erreur ${reponse.status}`);
  return corps as T;
};

/**
 * Identifiant de cet onglet, joint à ses enregistrements : il ignore ainsi ses propres
 * annonces et ne recharge que les changements venus d'ailleurs (MCP, autre fenêtre).
 */
export const AUTEUR = crypto.randomUUID();

const json = (methode: string, corps: unknown): RequestInit => ({ method: methode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });

export const api = {
  listerProjets: () => fetch('/api/projets').then(lire<ResumeProjet[]>),
  lireProjet: (id: string) => fetch(`/api/projets/${encodeURIComponent(id)}`).then(lire<ProjetSaisi>),
  creerProjet: (projet: ProjetSaisi) => fetch('/api/projets', json('POST', projet)).then(lire<{ id: string }>),
  /** `automatique` : enregistrement automatique (le serveur espace alors les sauvegardes). */
  enregistrerProjet: (id: string, projet: ProjetSaisi, automatique = false) =>
    fetch(`/api/projets/${encodeURIComponent(id)}?auteur=${AUTEUR}${automatique ? '&auto=1' : ''}`, json('PUT', projet)).then(lire<ProjetSaisi>),
  exporter: (id: string) => fetch(`/api/projets/${encodeURIComponent(id)}/export`, { method: 'POST' }).then(lire<Travail>),
  suivreExport: (idTravail: string) => fetch(`/api/export/${idTravail}`).then(lire<Travail>),
  listerMedias: () => fetch('/api/medias').then(lire<Media[]>),
  importerMedia: (fichier: File) =>
    fetch(`/api/medias?nom=${encodeURIComponent(fichier.name)}`, { method: 'PUT', body: fichier }).then(lire<Media>),
  listerPolices: () => fetch('/polices/polices.json').then(lire<{ polices: Police[] }>).then((r) => r.polices),
};
