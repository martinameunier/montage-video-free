/**
 * Bibliothèque, à gauche de l'éditeur : ce qu'on peut ajouter à la vidéo.
 *
 * - Texte : un nouveau texte.
 * - Médias : photos, vidéos et musiques du dossier de travail, avec import (bouton ou glisser
 *   des fichiers depuis l'ordinateur).
 * - Effets : superpositions, éléments graphiques, transitions et caméra, avec une recherche.
 *
 * Un clic ajoute l'objet à la tête de lecture ; on peut aussi le faire glisser sur la timeline.
 * Au survol d'un effet, une courte vidéo le montre en mouvement.
 */
import React, { useState } from 'react';
import type { Ajout } from '../logique/projet.ts';
import { BibliothequeEffets } from './BibliothequeEffets.tsx';
import { BibliothequeMedias } from './BibliothequeMedias.tsx';
import { glissable } from './glisser.ts';

export type ProprietesBibliotheque = {
  ajouter: (ajout: Ajout) => void;
  choisirMusique: (chemin: string) => void;
  importer: (fichiers: File[]) => Promise<void>;
};

type Onglet = 'ajouter' | 'medias' | 'effets';


export const Bibliotheque: React.FC<ProprietesBibliotheque> = ({ ajouter, choisirMusique, importer }) => {
  const [onglet, setOnglet] = useState<Onglet>('medias');
  return (
    <div className="bibliotheque">
      <div className="onglets">
        {(
          [
            ['ajouter', 'Texte'],
            ['medias', 'Médias'],
            ['effets', 'Effets'],
          ] as const
        ).map(([id, nom]) => (
          <button key={id} type="button" className={onglet === id ? 'actif' : ''} onClick={() => setOnglet(id)}>
            {nom}
          </button>
        ))}
      </div>
      {onglet === 'ajouter' ? <OngletTexte ajouter={ajouter} /> : null}
      {onglet === 'medias' ? <BibliothequeMedias ajouter={ajouter} choisirMusique={choisirMusique} importer={importer} /> : null}
      {onglet === 'effets' ? <BibliothequeEffets ajouter={ajouter} /> : null}
    </div>
  );
};

const OngletTexte: React.FC<{ ajouter: (a: Ajout) => void }> = ({ ajouter }) => (
  <div className="liste-biblio">
    <button type="button" className="carte-biblio" onClick={() => ajouter({ type: 'texte' })} {...glissable({ type: 'texte' })}>
      <b style={{ fontFamily: 'Montserrat', fontWeight: 800 }}>Aa</b>
      <span>Nouveau texte</span>
    </button>
    <p className="note">Police, couleurs, contour, bandeau, animations : tout se règle ensuite à droite.</p>
  </div>
);
