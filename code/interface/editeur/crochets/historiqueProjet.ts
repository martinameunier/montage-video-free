/**
 * Crochet React (« hook ») qui garde le projet ouvert et son historique (annuler / rétablir).
 *
 * - `changer` : changement terminé. Les frappes successives dans un même champ forment une
 *   seule étape d'annulation, sinon il faudrait annuler lettre par lettre.
 * - `changerEnCours` puis `terminer` : un glissement (timeline, poignée) ne crée qu'une étape.
 */
import { useCallback, useRef, useState } from 'react';
import type { ProjetSaisi } from '../../../remotion/projet/schema.ts';
import { annuler, creerHistorique, remplacer, retablir, valider, type Historique } from '../logique/historique.ts';

/** Deux saisies dans le même champ à moins de ce délai (ms) forment une seule étape. */
const DELAI_REGROUPEMENT = 1000;

export const useHistoriqueProjet = () => {
  const [historique, setHistorique] = useState<Historique<ProjetSaisi> | null>(null);
  const departGlissement = useRef<ProjetSaisi | null>(null);
  const derniereSaisie = useRef<{ cle: string; quand: number } | null>(null);

  const charger = useCallback((p: ProjetSaisi) => setHistorique(creerHistorique(p)), []);

  const changer = useCallback((suivant: ProjetSaisi, cle?: string) => {
    const maintenant = Date.now();
    const precedente = derniereSaisie.current;
    const regrouper = cle !== undefined && precedente?.cle === cle && maintenant - precedente.quand < DELAI_REGROUPEMENT;
    derniereSaisie.current = cle ? { cle, quand: maintenant } : null;
    setHistorique((h) => h && (regrouper ? remplacer(h, suivant) : valider(h, suivant)));
  }, []);

  const changerEnCours = useCallback((suivant: ProjetSaisi) => {
    setHistorique((h) => {
      if (!h) return h;
      departGlissement.current ??= h.present;
      return remplacer(h, suivant);
    });
  }, []);

  const terminer = useCallback(() => {
    const depart = departGlissement.current;
    departGlissement.current = null;
    if (depart) setHistorique((h) => h && valider(h, h.present, depart));
  }, []);

  return {
    historique,
    charger,
    changer,
    changerEnCours,
    terminer,
    annuler: () => setHistorique((h) => h && annuler(h)),
    retablir: () => setHistorique((h) => h && retablir(h)),
  };
};
