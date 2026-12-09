/**
 * Racine de l'éditeur : la liste des projets, ou l'éditeur d'un projet si l'adresse contient
 * « ?projet=<identifiant> » (on peut donc garder un projet en favori dans le navigateur).
 */
import React, { useEffect, useState } from 'react';
import { Editeur } from './composants/Editeur.tsx';
import { ListeProjets } from './composants/ListeProjets.tsx';

const projetDansAdresse = () => new URLSearchParams(window.location.search).get('projet');

export const App: React.FC = () => {
  const [projet, setProjet] = useState<string | null>(projetDansAdresse);

  // Boutons Précédent / Suivant du navigateur.
  useEffect(() => {
    const suivre = () => setProjet(projetDansAdresse());
    window.addEventListener('popstate', suivre);
    return () => window.removeEventListener('popstate', suivre);
  }, []);

  const aller = (id: string | null) => {
    window.history.pushState(null, '', id ? `?projet=${encodeURIComponent(id)}` : window.location.pathname);
    setProjet(id);
  };

  return projet ? <Editeur key={projet} id={projet} retour={() => aller(null)} /> : <ListeProjets ouvrir={aller} />;
};
