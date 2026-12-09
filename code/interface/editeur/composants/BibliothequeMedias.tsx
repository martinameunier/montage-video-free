/** Onglet « Médias » de la bibliothèque : import (clic ou dépôt de fichiers), puis photos, vidéos et musiques. */
import React, { useContext, useRef, useState } from 'react';
import type { Media } from '../api.ts';
import type { Ajout } from '../logique/projet.ts';
import type { ProprietesBibliotheque } from './Bibliotheque.tsx';
import { glissable } from './glisser.ts';
import { ContexteEditeur } from './contexte.ts';

export const BibliothequeMedias: React.FC<ProprietesBibliotheque> = ({ ajouter, choisirMusique, importer }) => {
  const { medias } = useContext(ContexteEditeur);
  const champFichier = useRef<HTMLInputElement>(null);
  const [survol, setSurvol] = useState(false);
  const [envoi, setEnvoi] = useState<string | null>(null);

  const envoyer = async (fichiers: File[]) => {
    if (!fichiers.length) return;
    setEnvoi(`Import de ${fichiers.length} fichier(s)…`);
    try {
      await importer(fichiers);
      setEnvoi(null);
    } catch (e) {
      setEnvoi(`Échec : ${(e as Error).message}`);
    }
  };

  const groupes: [Media['type'], string][] = [
    ['images', 'Photos'],
    ['videos', 'Vidéos'],
    ['musiques', 'Musiques'],
  ];
  return (
    <div className="liste-biblio">
      <div
        className={`depot${survol ? ' survol' : ''}`}
        onClick={() => champFichier.current?.click()}
        onDragOver={(e) => {
          if (!e.dataTransfer.types.includes('Files')) return;
          e.preventDefault();
          setSurvol(true);
        }}
        onDragLeave={() => setSurvol(false)}
        onDrop={(e) => {
          e.preventDefault();
          setSurvol(false);
          void envoyer([...e.dataTransfer.files]);
        }}
      >
        <b>Importer</b> : clique ou dépose des photos, vidéos, musiques
        <input ref={champFichier} type="file" multiple hidden accept="image/*,video/*,audio/*" onChange={(e) => void envoyer([...(e.target.files ?? [])])} />
      </div>
      {envoi ? <p className="note">{envoi}</p> : null}
      {groupes.map(([type, titre]) => {
        const liste = medias.filter((m) => m.type === type);
        if (!liste.length) return null;
        return (
          <div key={type}>
            <h3>{titre}</h3>
            <div className={type === 'musiques' ? 'musiques' : 'vignettes'}>
              {liste.map((m) => {
                if (type === 'musiques') {
                  return (
                    <button key={m.chemin} type="button" className="carte-biblio" onClick={() => choisirMusique(m.chemin)} title="Choisir comme musique de fond">
                      <span>♪</span>
                      <span>{m.nom}</span>
                    </button>
                  );
                }
                const ajout: Ajout = type === 'images' ? { type: 'image', fichier: m.chemin } : { type: 'video', fichier: m.chemin };
                return (
                  <button key={m.chemin} type="button" className="vignette" onClick={() => ajouter(ajout)} title={`Ajouter « ${m.nom} »`} {...glissable(ajout)}>
                    {type === 'images' ? <img src={`/${m.chemin}`} alt="" loading="lazy" /> : <video src={`/${m.chemin}#t=0.5`} muted preload="metadata" />}
                    <span>{m.nom}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      {!medias.length ? <p className="note">Aucun média pour l'instant.</p> : null}
    </div>
  );
};
