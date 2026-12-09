/** Barre du haut de l'éditeur : retour, nom, annuler / rétablir, enregistrement, export. */
import React from 'react';
import type { Travail } from '../api.ts';
import type { EtatEnregistrement } from '../crochets/enregistrementAuto.ts';

type Proprietes = {
  nom: string;
  retour: () => void;
  annuler?: () => void;
  retablir?: () => void;
  enregistrement: EtatEnregistrement;
  travail: Travail | null;
  exporter: () => void;
  visionner: () => void;
};

const TEXTES = { enregistré: 'Enregistré', externe: 'Mis à jour de l’extérieur', modifié: 'Modifications…', enregistrement: 'Enregistrement…', invalide: 'Non enregistré (à corriger)', erreur: 'Erreur d’enregistrement' };
const CLASSES = { enregistré: 'ok', externe: 'ok', modifié: 'doux', enregistrement: 'doux', invalide: 'alerte', erreur: 'erreur' };

export const BarreOutils: React.FC<Proprietes> = ({ nom, retour, annuler, retablir, enregistrement, travail, exporter, visionner }) => (
  <header className="barre-outils">
    <button type="button" className="secondaire" onClick={retour} title="Retour à la liste des projets">← Projets</button>
    <b className="nom-projet">{nom}</b>
    <button type="button" className="secondaire" disabled={!annuler} onClick={annuler} title="Annuler (Ctrl + Z)">↶ Annuler</button>
    <button type="button" className="secondaire" disabled={!retablir} onClick={retablir} title="Rétablir (Ctrl + Maj + Z)">↷ Rétablir</button>
    <span className={`etat-enregistrement ${CLASSES[enregistrement.etat]}`} title={enregistrement.message}>
      {TEXTES[enregistrement.etat]}
    </span>
    <span className="espace" />
    <a className="lien-notice" href="/notice.html" target="_blank" rel="noreferrer" title="Notice d'utilisation">Aide</a>
    <button type="button" className="secondaire" onClick={visionner} title="Lire tout le montage depuis le début, en plein écran et avec le son (V)">
      ▶ Visionner
    </button>
    <SuiviExport travail={travail} />
    <button type="button" onClick={exporter} disabled={travail?.etat === 'en cours'}>Exporter la vidéo</button>
  </header>
);

const SuiviExport: React.FC<{ travail: Travail | null }> = ({ travail }) => {
  if (!travail) return null;
  if (travail.etat === 'erreur') return <span className="suivi-export erreur" title={travail.erreur ?? ''}>Export échoué : {travail.erreur}</span>;
  if (travail.etat === 'terminé') {
    return (
      <span className="suivi-export ok">
        Exporté : <a href={`/exports/${encodeURIComponent(travail.fichier ?? '')}`} target="_blank" rel="noreferrer">{travail.fichier}</a>
      </span>
    );
  }
  return (
    <span className="suivi-export">
      {travail.etape} · {travail.progression} %
      <span className="barre-progression">
        <span style={{ width: `${travail.progression}%` }} />
      </span>
    </span>
  );
};
