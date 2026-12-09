/**
 * Accueil de l'éditeur : la liste des projets (les plus récents d'abord) et la création d'un
 * nouveau projet (nom, format, durée).
 */
import React, { useEffect, useState } from 'react';
import { MODELES_FORMAT, type ModeleFormat } from '../../../remotion/projet/format.ts';
import { api, type ResumeProjet } from '../api.ts';
import { formaterTemps } from '../logique/temps.ts';

export const ListeProjets: React.FC<{ ouvrir: (id: string) => void }> = ({ ouvrir }) => {
  const [projets, setProjets] = useState<ResumeProjet[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [nom, setNom] = useState('');
  const [modele, setModele] = useState<ModeleFormat>('vertical');
  const [duree, setDuree] = useState('15');

  useEffect(() => {
    api.listerProjets().then(setProjets, (e: Error) => setErreur(e.message));
  }, []);

  const creer = async (e: React.FormEvent) => {
    e.preventDefault();
    setErreur(null);
    try {
      const { id } = await api.creerProjet({
        nom: nom.trim() || 'Nouveau projet',
        duree: Number(duree.replace(',', '.')) || 15,
        format: { modele },
      });
      ouvrir(id);
    } catch (err) {
      setErreur((err as Error).message);
    }
  };

  return (
    <div className="accueil">
      <header className="barre-outils">
        <a href="/" className="secondaire bouton">← Accueil</a>
        <b className="nom-projet">Éditeur : mes projets</b>
      </header>
      <div className="contenu-accueil">
        <form className="carte nouveau" onSubmit={(e) => void creer(e)}>
          <h2>Nouveau projet</h2>
          <label className="champ">
            <span className="libelle">Nom</span>
            <input type="text" value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Par exemple : Annonce de mars" />
          </label>
          <label className="champ">
            <span className="libelle">Format</span>
            <select value={modele} onChange={(e) => setModele(e.target.value as ModeleFormat)}>
              {Object.entries(MODELES_FORMAT).map(([id, m]) => (
                <option key={id} value={id}>
                  {m.libelle}
                </option>
              ))}
            </select>
          </label>
          <label className="champ">
            <span className="libelle">Durée (secondes)</span>
            <input type="text" inputMode="decimal" value={duree} onChange={(e) => setDuree(e.target.value)} />
          </label>
          <button type="submit">Créer et ouvrir</button>
          {erreur ? <p className="erreur">{erreur}</p> : null}
        </form>
        <div className="carte">
          <h2>Projets</h2>
          {projets === null ? <p className="note">Chargement…</p> : null}
          {projets?.length === 0 ? <p className="note">Aucun projet pour l'instant : crée le premier à gauche.</p> : null}
          <div className="liste-projets">
            {projets?.map((p) => (
              <button key={p.id} type="button" className="ligne-projet" onClick={() => ouvrir(p.id)}>
                <b>{p.nom}</b>
                <span>{p.serie ?? ''}</span>
                <span>{formaterTemps(p.duree)}</span>
                <span>{p.elements} élément(s)</span>
                <span>{new Date(p.modifie).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
