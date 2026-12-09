/**
 * Crochet React qui enregistre le projet tout seul, un court instant après chaque changement
 * (le serveur le vérifie et espace les sauvegardes), et prévient avant de quitter la page si
 * un changement n'est pas encore enregistré.
 */
import { useEffect, useRef, useState } from 'react';
import type { ProjetSaisi } from '../../../remotion/projet/schema.ts';
import { problemesEnTexte, verifierProjet } from '../../../remotion/projet/verifier.ts';
import { api } from '../api.ts';

/** Délai avant l'enregistrement automatique, en millisecondes. */
const DELAI = 800;

export type EtatEnregistrement = { etat: 'enregistré' | 'externe' | 'modifié' | 'enregistrement' | 'invalide' | 'erreur'; message?: string };

export const useEnregistrementAuto = (id: string, projet: ProjetSaisi | undefined) => {
  const [etat, setEtat] = useState<EtatEnregistrement>({ etat: 'enregistré' });
  const enregistre = useRef<ProjetSaisi | null>(null);

  /** Enregistre tout de suite (avant un export) si besoin. */
  const enregistrerMaintenant = async () => {
    if (!projet || enregistre.current === projet) return;
    await api.enregistrerProjet(id, projet);
    enregistre.current = projet;
    setEtat({ etat: 'enregistré' });
  };

  /** Note qu'une version venue d'ailleurs (MCP, autre fenêtre) est déjà enregistrée. */
  const noterVersionExterne = (version: ProjetSaisi) => {
    enregistre.current = version;
    setEtat({ etat: 'externe', message: 'Projet modifié hors de cet onglet (par Claude ou une autre fenêtre).' });
  };

  useEffect(() => {
    if (!projet) return;
    if (enregistre.current === null) enregistre.current = projet; // projet tout juste chargé
    if (enregistre.current === projet) return;
    const verification = verifierProjet(projet);
    if (!verification.ok) return setEtat({ etat: 'invalide', message: problemesEnTexte(verification.problemes) });
    setEtat({ etat: 'modifié' });
    const minuteur = setTimeout(() => {
      setEtat({ etat: 'enregistrement' });
      api.enregistrerProjet(id, projet, true).then(
        () => {
          enregistre.current = projet;
          setEtat({ etat: 'enregistré' });
        },
        (e: Error) => setEtat({ etat: 'erreur', message: e.message }),
      );
    }, DELAI);
    return () => clearTimeout(minuteur);
  }, [projet, id]);

  useEffect(() => {
    const avertir = (e: BeforeUnloadEvent) => {
      if (etat.etat !== 'enregistré' && etat.etat !== 'externe') e.preventDefault();
    };
    window.addEventListener('beforeunload', avertir);
    return () => window.removeEventListener('beforeunload', avertir);
  }, [etat.etat]);

  return { etat, enregistrerMaintenant, noterVersionExterne };
};
