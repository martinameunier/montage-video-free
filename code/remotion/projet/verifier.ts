/**
 * Vérification complète d'un projet : format (schema.ts) ET effets (existence, emplacement, réglages).
 * Sans JSX : utilisé par le serveur, le MCP et les tests.
 */
import { verifierUtilisation } from '../effets/registre.ts';
import { validerProjet, type Probleme, type Projet } from './schema.ts';

export type ResultatVerification = { ok: true; projet: Projet } | { ok: false; problemes: Probleme[] };

/** Liste les problèmes d'effets d'un projet déjà valide sur la forme. */
export const problemesEffets = (projet: Projet): Probleme[] => {
  const problemes: Probleme[] = [];
  const noter = (chemin: string, message: string | null) => {
    if (message) problemes.push({ chemin, message });
  };
  projet.elements.forEach((el, i) => {
    const base = `elements.${i}`;
    if (el.entree) noter(`${base}.entree`, verifierUtilisation(el.entree.effet, 'entree', el.entree.reglages, el.type));
    if (el.sortie) noter(`${base}.sortie`, verifierUtilisation(el.sortie.effet, 'sortie', el.sortie.reglages, el.type));
    el.mouvements.forEach((m, j) => noter(`${base}.mouvements.${j}`, verifierUtilisation(m.effet, 'mouvements', m.reglages, el.type)));
    el.filtres.forEach((f, j) => noter(`${base}.filtres.${j}`, verifierUtilisation(f.effet, 'filtres', f.reglages, el.type)));
    if (el.type === 'effet') noter(`${base}.effet`, verifierUtilisation(el.effet, 'calque', el.reglages, el.type));
  });
  return problemes;
};

/** Vérifie tout un projet. Renvoie le projet complété, ou la liste des problèmes en français. */
export const verifierProjet = (donnees: unknown): ResultatVerification => {
  const resultat = validerProjet(donnees);
  if (!resultat.ok) return resultat;
  const problemes = problemesEffets(resultat.projet);
  return problemes.length ? { ok: false, problemes } : resultat;
};

/** Met une liste de problèmes sous forme de texte lisible (une ligne par problème). */
export const problemesEnTexte = (problemes: Probleme[]): string =>
  problemes.map((p) => `• ${p.chemin} : ${p.message}`).join('\n');

/** Liste les fichiers médias utilisés par un projet (fond, musique, images, vidéos). */
export const mediasUtilises = (projet: Projet): string[] => {
  const fichiers = new Set<string>();
  if (projet.fond.type === 'image') fichiers.add(projet.fond.fichier);
  if (projet.musique) fichiers.add(projet.musique.fichier);
  for (const el of projet.elements) if (el.type === 'image' || el.type === 'video') fichiers.add(el.fichier);
  return [...fichiers].filter((f) => !/^(https?:|data:)/.test(f));
};
