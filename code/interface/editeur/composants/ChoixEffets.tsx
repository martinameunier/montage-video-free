/**
 * Choix des effets d'un élément : animation d'apparition ou de disparition (un effet), et
 * listes de mouvements continus ou de filtres (plusieurs effets). Chaque effet choisi montre
 * son formulaire de réglages et sa vidéo d'aperçu.
 */
import React, { useMemo } from 'react';
import { trouverFiche } from '../../../remotion/effets/registre.ts';
import { champsReglages, effetsPour, type Emplacement } from '../logique/effets.ts';
import { avecValeur, type Champ } from '../logique/formulaire.ts';
import type { ElementSaisi } from '../logique/projet.ts';
import { Champs } from './Champs.tsx';
import { BoutonVideoEffet } from './VideoEffet.tsx';

export type EffetApplique = { effet: string; reglages?: Record<string, unknown> };
export type Animation = EffetApplique & { duree?: number };

/** Liste déroulante des effets possibles à un emplacement. */
const ListeDeroulante: React.FC<{ emplacement: Emplacement; type: string; valeur: string; vide: string; changer: (id: string) => void }> = (p) => {
  const effets = useMemo(() => effetsPour(p.emplacement, p.type), [p.emplacement, p.type]);
  return (
    <select value={p.valeur} onChange={(e) => p.changer(e.target.value)}>
      <option value="">{p.vide}</option>
      {effets.map((f) => (
        <option key={f.id} value={f.id} title={f.description}>
          {f.nom}
        </option>
      ))}
    </select>
  );
};

/** Vidéo et réglages d'un effet choisi. */
const ReglagesEffet: React.FC<{ effet: EffetApplique; changer: (e: EffetApplique) => void }> = ({ effet, changer }) => (
  <>
    <BoutonVideoEffet key={effet.effet} id={effet.effet} />
    <Champs champs={champsReglages(effet.effet)} valeurs={effet.reglages ?? {}} changer={(cle, v) => changer({ ...effet, reglages: avecValeur(effet.reglages ?? {}, cle, v) })} />
  </>
);

const CHAMP_DUREE: Champ = { cle: 'duree', libelle: 'Durée (s)', genre: 'nombre', defaut: 0.5, min: 0.05, max: 10, pas: 0.05, facultatif: false };

type ProprietesAnimation = { emplacement: 'entree' | 'sortie'; element: ElementSaisi; valeur?: Animation; changer: (v: Animation | undefined) => void };

/** Apparition ou disparition : un effet, sa durée et ses réglages. */
export const ChoixAnimation: React.FC<ProprietesAnimation> = ({ emplacement, element, valeur, changer }) => (
  <div className="effet-applique">
    <ListeDeroulante
      emplacement={emplacement}
      type={element.type}
      valeur={valeur?.effet ?? ''}
      vide="(aucune)"
      changer={(id) => changer(id ? { effet: id, duree: valeur?.duree ?? trouverFiche(id)?.dureeConseillee } : undefined)}
    />
    {valeur ? (
      <>
        <Champs champs={[CHAMP_DUREE]} valeurs={valeur} changer={(cle, v) => changer(avecValeur(valeur, cle, v))} />
        <ReglagesEffet effet={valeur} changer={changer} />
      </>
    ) : null}
  </div>
);

type ProprietesListe = { emplacement: 'mouvements' | 'filtres'; element: ElementSaisi; valeur: EffetApplique[]; changer: (v: EffetApplique[]) => void };

/** Mouvements ou filtres : plusieurs effets, chacun avec ses réglages et un bouton pour le retirer. */
export const ListeEffets: React.FC<ProprietesListe> = ({ emplacement, element, valeur, changer }) => (
  <div>
    {valeur.map((applique, i) => (
      <div key={i} className="effet-applique">
        <div className="ligne-effet">
          <b>{trouverFiche(applique.effet)?.nom ?? applique.effet}</b>
          <button type="button" className="secondaire" onClick={() => changer(valeur.filter((_, j) => j !== i))}>Retirer</button>
        </div>
        <ReglagesEffet effet={applique} changer={(e) => changer(valeur.map((x, j) => (j === i ? e : x)))} />
      </div>
    ))}
    <ListeDeroulante emplacement={emplacement} type={element.type} valeur="" vide="+ Ajouter…" changer={(id) => id && changer([...valeur, { effet: id, reglages: {} }])} />
  </div>
);
