/**
 * Annuler / rétablir : on garde les états précédents (passé) et ceux qu'on a annulés (futur).
 *
 * Deux façons de changer l'état :
 * - `valider` : un changement terminé (il entre dans l'historique) ;
 * - `remplacer` : un changement en cours (pendant qu'on fait glisser un élément) : il ne crée pas
 *   d'étape, sinon chaque pixel de glissement serait une étape à annuler. On appelle ensuite
 *   `valider` au relâchement, avec l'état de départ du glissement.
 * Fonctions pures, testées unitairement.
 */
export type Historique<T> = { passe: T[]; present: T; futur: T[] };

/** Nombre d'étapes gardées. */
export const ETAPES_MAX = 100;

export const creerHistorique = <T,>(present: T): Historique<T> => ({ passe: [], present, futur: [] });

/** Enregistre un nouvel état. `depart` : l'état d'avant, s'il diffère du présent (fin de glissement). */
export const valider = <T,>(h: Historique<T>, suivant: T, depart: T = h.present): Historique<T> => {
  if (suivant === depart) return { ...h, present: suivant };
  return { passe: [...h.passe, depart].slice(-ETAPES_MAX), present: suivant, futur: [] };
};

/** Change l'état sans créer d'étape (changement en cours). */
export const remplacer = <T,>(h: Historique<T>, suivant: T): Historique<T> => ({ ...h, present: suivant });

export const annuler = <T,>(h: Historique<T>): Historique<T> => {
  const precedent = h.passe.at(-1);
  if (precedent === undefined) return h;
  return { passe: h.passe.slice(0, -1), present: precedent, futur: [h.present, ...h.futur] };
};

export const retablir = <T,>(h: Historique<T>): Historique<T> => {
  const [suivant, ...reste] = h.futur;
  if (suivant === undefined) return h;
  return { passe: [...h.passe, h.present], present: suivant, futur: reste };
};

export const peutAnnuler = (h: Historique<unknown>) => h.passe.length > 0;
export const peutRetablir = (h: Historique<unknown>) => h.futur.length > 0;
