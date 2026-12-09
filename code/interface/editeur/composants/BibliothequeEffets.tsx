/**
 * Onglet « Effets » de la bibliothèque : effets à poser sur la timeline, par famille, avec une
 * recherche. Au survol d'un effet, sa vidéo d'aperçu s'affiche à côté.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { effetsParFamille } from '../logique/effets.ts';
import type { Ajout } from '../logique/projet.ts';
import { glissable } from './glisser.ts';
import { VideoEffet } from './VideoEffet.tsx';

/** Temps de survol avant d'afficher la vidéo d'un effet (évite de lancer des calculs en passant). */
const DELAI_SURVOL = 350;

export const BibliothequeEffets: React.FC<{ ajouter: (a: Ajout) => void }> = ({ ajouter }) => {
  const [recherche, setRecherche] = useState('');
  const groupes = useMemo(() => effetsParFamille(recherche), [recherche]);
  // Effet survolé et hauteur de sa carte, pour placer la vidéo à côté.
  const [survol, setSurvol] = useState<{ id: string; haut: number } | null>(null);
  const minuteur = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(minuteur.current), []);
  const entrer = (id: string, e: React.MouseEvent<HTMLElement>) => {
    const haut = e.currentTarget.getBoundingClientRect().top;
    clearTimeout(minuteur.current);
    minuteur.current = setTimeout(() => setSurvol({ id, haut }), DELAI_SURVOL);
  };
  const sortir = () => {
    clearTimeout(minuteur.current);
    setSurvol(null);
  };
  return (
    <div className="liste-biblio">
      <input type="search" placeholder="Chercher un effet (neige, cadre, flash…)" value={recherche} onChange={(e) => setRecherche(e.target.value)} />
      <p className="note">Survole un effet pour le voir en vidéo. Les animations et filtres d'un texte ou d'une image se choisissent dans ses propriétés.</p>
      {groupes.map((g) => (
        <div key={g.famille}>
          <h3>{g.libelle}</h3>
          {g.effets.map((f) => (
            <button
              key={f.id}
              type="button"
              className="carte-biblio effet"
              onClick={() => ajouter({ type: 'effet', effet: f.id })}
              onMouseEnter={(e) => entrer(f.id, e)}
              onMouseLeave={sortir}
              {...glissable({ type: 'effet', effet: f.id })}
            >
              <b>{f.nom}</b>
              <small>{f.description}</small>
            </button>
          ))}
        </div>
      ))}
      {!groupes.length ? <p className="note">Aucun effet ne correspond.</p> : null}
      {survol ? (
        <div className="survol-effet" style={{ top: Math.max(60, Math.min(survol.haut, window.innerHeight - 420)) }}>
          <VideoEffet id={survol.id} />
        </div>
      ) : null}
    </div>
  );
};
