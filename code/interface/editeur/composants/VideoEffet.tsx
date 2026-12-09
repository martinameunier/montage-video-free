/**
 * Vidéo de quelques secondes qui montre un effet (calculée par le serveur la première fois,
 * puis gardée : voir serveur/videos-effets.ts). Elle est dans le format du projet ouvert.
 */
import React, { useContext, useState } from 'react';
import { ContexteEditeur } from './contexte.ts';

/** Adresse de la vidéo d'aperçu d'un effet. */
export const adresseVideoEffet = (id: string, modele: string) => `/api/effets/${encodeURIComponent(id)}/video?format=${modele}`;

export const VideoEffet: React.FC<{ id: string; className?: string }> = ({ id, className }) => {
  const { modele } = useContext(ContexteEditeur);
  const [etat, setEtat] = useState<'chargement' | 'prete' | 'erreur'>('chargement');
  return (
    <div className={`video-effet ${className ?? ''}`}>
      <video
        key={`${id}-${modele}`}
        src={adresseVideoEffet(id, modele)}
        autoPlay
        loop
        muted
        playsInline
        onLoadedData={() => setEtat('prete')}
        onError={() => setEtat('erreur')}
      />
      {etat === 'chargement' ? <span className="attente">Préparation de la vidéo… (quelques secondes la première fois)</span> : null}
      {etat === 'erreur' ? <span className="attente erreur">Vidéo impossible à calculer.</span> : null}
    </div>
  );
};

/** Bouton « Voir l'effet » qui déplie la vidéo sous lui. */
export const BoutonVideoEffet: React.FC<{ id: string }> = ({ id }) => {
  const [ouvert, setOuvert] = useState(false);
  return (
    <div className="bouton-video">
      <button type="button" className="lien" onClick={() => setOuvert(!ouvert)}>
        {ouvert ? 'Masquer la vidéo' : '▶ Voir l’effet en vidéo'}
      </button>
      {ouvert ? <VideoEffet id={id} className="petite" /> : null}
    </div>
  );
};
