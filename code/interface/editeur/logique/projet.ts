/**
 * Modifications d'un projet faites par l'éditeur. Chaque fonction renvoie un NOUVEAU projet
 * (sans toucher à l'ancien), ce qui rend possible l'annulation.
 *
 * On travaille sur le projet « tel qu'écrit » (ProjetSaisi) : les champs laissés à leur valeur
 * par défaut ne sont pas ajoutés, le fichier reste court et lisible.
 * Fonctions pures, testées unitairement.
 */
import { trouverFiche } from '../../../remotion/effets/registre.ts';
import type { ProjetSaisi } from '../../../remotion/projet/schema.ts';
import { arrondir, borner } from './temps.ts';

export type ElementSaisi = NonNullable<ProjetSaisi['elements']>[number];
export type TypeElement = ElementSaisi['type'];

/** Durée minimale d'un élément, en secondes. */
export const DUREE_MIN = 0.1;

export const elementsDe = (p: ProjetSaisi): ElementSaisi[] => p.elements ?? [];

export const trouverElement = (p: ProjetSaisi, id: string): ElementSaisi | undefined => elementsDe(p).find((e) => e.id === id);

/** Piste d'un élément (0 si non précisée). */
export const pisteDe = (e: ElementSaisi): number => e.piste ?? 0;

/** Numéro de la piste la plus haute utilisée (-1 si le projet est vide). */
export const pisteMax = (p: ProjetSaisi): number => Math.max(-1, ...elementsDe(p).map(pisteDe));

/** Identifiant libre à partir d'une base : « texte », puis « texte-2 », « texte-3 »… */
export const identifiantLibre = (p: ProjetSaisi, base: string): string => {
  const propre = base.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'element';
  const pris = new Set(elementsDe(p).map((e) => e.id));
  if (!pris.has(propre)) return propre;
  let n = 2;
  while (pris.has(`${propre}-${n}`)) n++;
  return `${propre}-${n}`;
};

export type Ajout =
  | { type: 'texte'; texte?: string }
  | { type: 'image'; fichier: string }
  | { type: 'video'; fichier: string }
  | { type: 'effet'; effet: string };

/**
 * Fabrique un nouvel élément prêt à poser au moment `debut`, sur une nouvelle piste au-dessus
 * des autres. Sa durée : celle conseillée par l'effet, sinon 3 s, sans dépasser la fin.
 */
export const nouvelElement = (p: ProjetSaisi, ajout: Ajout, debut: number): ElementSaisi => {
  const depart = borner(arrondir(debut), 0, Math.max(0, p.duree - DUREE_MIN));
  const conseillee = ajout.type === 'effet' ? (trouverFiche(ajout.effet)?.dureeConseillee ?? 3) : 3;
  const duree = Math.max(DUREE_MIN, Math.min(conseillee, p.duree - depart));
  const commun = { debut: depart, duree: arrondir(duree, 0.01), piste: pisteMax(p) + 1 };
  switch (ajout.type) {
    case 'texte':
      return { id: identifiantLibre(p, 'texte'), type: 'texte', texte: ajout.texte ?? 'Nouveau texte', graisse: 800, ...commun };
    case 'image':
      return { id: identifiantLibre(p, nomSansExtension(ajout.fichier)), type: 'image', fichier: ajout.fichier, largeur: 600, ...commun };
    case 'video':
      return { id: identifiantLibre(p, nomSansExtension(ajout.fichier)), type: 'video', fichier: ajout.fichier, ...commun };
    case 'effet':
      return { id: identifiantLibre(p, ajout.effet), type: 'effet', effet: ajout.effet, reglages: {}, ...commun };
  }
};

const nomSansExtension = (chemin: string): string => (chemin.split('/').pop() ?? chemin).replace(/\.[^.]+$/, '');

export const ajouterElement = (p: ProjetSaisi, e: ElementSaisi): ProjetSaisi => ({ ...p, elements: [...elementsDe(p), e] });

/**
 * Change des champs d'un élément. Un champ mis à `undefined` est retiré (il reprend alors sa
 * valeur par défaut).
 */
export const modifierElement = (p: ProjetSaisi, id: string, changements: Record<string, unknown>): ProjetSaisi => ({
  ...p,
  elements: elementsDe(p).map((e) => {
    if (e.id !== id) return e;
    const suivant: Record<string, unknown> = { ...e, ...changements };
    for (const [cle, valeur] of Object.entries(changements)) if (valeur === undefined) delete suivant[cle];
    return suivant as ElementSaisi;
  }),
});

export const supprimerElement = (p: ProjetSaisi, id: string): ProjetSaisi => ({ ...p, elements: elementsDe(p).filter((e) => e.id !== id) });

/** Copie un élément juste après l'original (même piste), si la place le permet. */
export const dupliquerElement = (p: ProjetSaisi, id: string): { projet: ProjetSaisi; id: string } | null => {
  const e = trouverElement(p, id);
  if (!e) return null;
  const nouvelId = identifiantLibre(p, e.id.replace(/-\d+$/, ''));
  const debut = borner(e.debut + e.duree, 0, Math.max(0, p.duree - DUREE_MIN));
  const copie = { ...structuredClone(e), id: nouvelId, debut, duree: Math.min(e.duree, p.duree - debut) } as ElementSaisi;
  return { projet: ajouterElement(p, copie), id: nouvelId };
};

/** Déplace un élément dans le temps (et éventuellement de piste), sans sortir de la vidéo. */
export const deplacerElement = (p: ProjetSaisi, id: string, debut: number, piste?: number): ProjetSaisi => {
  const e = trouverElement(p, id);
  if (!e) return p;
  const max = Math.max(0, p.duree - Math.min(e.duree, p.duree));
  const changements: Record<string, unknown> = { debut: arrondir(borner(debut, 0, max), 0.01) };
  if (piste !== undefined) changements.piste = Math.max(0, Math.round(piste));
  return modifierElement(p, id, changements);
};

/** Allonge ou raccourcit un élément par son bord gauche (« debut ») ou droit (« fin »). */
export const redimensionnerElement = (p: ProjetSaisi, id: string, bord: 'debut' | 'fin', t: number): ProjetSaisi => {
  const e = trouverElement(p, id);
  if (!e) return p;
  const fin = e.debut + e.duree;
  if (bord === 'fin') {
    const nouvelleFin = borner(t, e.debut + DUREE_MIN, p.duree);
    return modifierElement(p, id, { duree: arrondir(nouvelleFin - e.debut, 0.01) });
  }
  const nouveauDebut = borner(t, 0, fin - DUREE_MIN);
  return modifierElement(p, id, { debut: arrondir(nouveauDebut, 0.01), duree: arrondir(fin - nouveauDebut, 0.01) });
};

/** Repères d'aimantation : débuts et fins des autres éléments, plus 0 et la fin de la vidéo. */
export const reperesAimantation = (p: ProjetSaisi, sauf?: string): number[] => [
  0,
  p.duree,
  ...elementsDe(p)
    .filter((e) => e.id !== sauf)
    .flatMap((e) => [e.debut, e.debut + e.duree]),
];

/** Éléments visibles à l'instant t (pour la sélection par clic dans l'aperçu). */
export const elementsActifs = (p: ProjetSaisi, t: number): ElementSaisi[] =>
  elementsDe(p).filter((e) => t >= e.debut && t < e.debut + e.duree);

/** Change la durée totale ; les éléments qui dépasseraient sont raccourcis (jamais supprimés). */
export const changerDuree = (p: ProjetSaisi, duree: number): ProjetSaisi => {
  const d = Math.max(0.5, arrondir(duree, 0.01));
  return {
    ...p,
    duree: d,
    elements: elementsDe(p).map((e) => {
      const debut = Math.min(e.debut, Math.max(0, d - DUREE_MIN));
      return { ...e, debut, duree: Math.max(DUREE_MIN, Math.min(e.duree, d - debut)) };
    }),
  };
};

/**
 * Valeurs de l'élément telles qu'on les voit dans un format : ses champs, remplacés par ses
 * ajustements propres à ce format (« parFormat »), comme le fait le moteur de rendu.
 */
export const valeursDansFormat = (e: ElementSaisi, modele: string): Record<string, unknown> => ({
  ...e,
  ...(e.parFormat?.[modele] ?? {}),
});

/**
 * Change des champs d'un élément en respectant les ajustements par format :
 * - si `propreAuFormat` est vrai, le changement ne vaut que pour ce format (rangé dans parFormat) ;
 * - sinon il vaut pour tous les formats, SAUF pour un champ déjà ajusté dans ce format : on
 *   modifie alors l'ajustement, sinon le changement serait invisible à l'écran.
 * Un ajustement revenu à `undefined` est retiré ; un parFormat vide disparaît.
 */
export const modifierSelonFormat = (
  p: ProjetSaisi,
  id: string,
  modele: string,
  changements: Record<string, unknown>,
  propreAuFormat: boolean,
): ProjetSaisi => {
  const e = trouverElement(p, id);
  if (!e) return p;
  const ajustements: Record<string, unknown> = { ...(e.parFormat?.[modele] ?? {}) };
  const communs: Record<string, unknown> = {};
  for (const [cle, valeur] of Object.entries(changements)) {
    if (propreAuFormat || cle in ajustements) {
      if (valeur === undefined) delete ajustements[cle];
      else ajustements[cle] = valeur;
    } else communs[cle] = valeur;
  }
  const parFormat: Record<string, Record<string, unknown>> = { ...(e.parFormat ?? {}) };
  if (Object.keys(ajustements).length) parFormat[modele] = ajustements;
  else delete parFormat[modele];
  return modifierElement(p, id, { ...communs, parFormat: Object.keys(parFormat).length ? parFormat : undefined });
};

/** Nom court d'un élément pour la timeline : son nom, son texte, son effet ou son fichier. */
export const nomCourt = (e: ElementSaisi): string => {
  if (e.nom) return e.nom;
  switch (e.type) {
    case 'texte':
      return (typeof e.texte === 'string' ? e.texte : e.texte.map((m) => m.texte).join('')).replace(/\s+/g, ' ').trim() || '(texte vide)';
    case 'effet':
      return trouverFiche(e.effet)?.nom ?? e.effet;
    default:
      return nomSansExtension(e.fichier);
  }
};
