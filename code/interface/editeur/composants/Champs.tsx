/**
 * Formulaire générique : affiche une liste de champs (voir logique/formulaire.ts) et renvoie
 * chaque modification. Sert aux éléments, au projet et aux réglages des 95 effets.
 */
import React, { useContext, useEffect, useState } from 'react';
import { lireNombre, valeurAEnregistrer, valeurAffichee, type Champ } from '../logique/formulaire.ts';
import { ChampCouleur } from './ChampCouleur.tsx';
import { ChampMorceaux } from './ChampMorceaux.tsx';
import { ContexteEditeur } from './contexte.ts';

type Proprietes = {
  champs: Champ[];
  valeurs: Record<string, unknown>;
  /** Appelé avec la clé et la nouvelle valeur (undefined = revenir à la valeur par défaut). */
  changer: (cle: string, valeur: unknown) => void;
};

export const Champs: React.FC<Proprietes> = ({ champs, valeurs, changer }) => (
  <div className="champs">
    {champs.map((champ) => (
      <UnChamp key={champ.cle} champ={champ} valeur={valeurAffichee(champ, valeurs)} present={valeurs[champ.cle] !== undefined} changer={(v) => changer(champ.cle, valeurAEnregistrer(champ, v))} />
    ))}
  </div>
);

/** Zone de saisie d'un nombre : on garde le texte tapé tant qu'il n'est pas un nombre complet. */
const SaisieNombre: React.FC<{ champ: Champ; valeur: unknown; changer: (v: unknown) => void }> = ({ champ, valeur, changer }) => {
  const [texte, setTexte] = useState(valeur === undefined ? '' : String(valeur));
  useEffect(() => setTexte(valeur === undefined ? '' : String(valeur)), [valeur]);
  const curseur = champ.min !== undefined && champ.max !== undefined && champ.max - champ.min <= 1000;
  return (
    <span className="nombre">
      {curseur ? (
        <input type="range" min={champ.min} max={champ.max} step={champ.pas} value={Number(valeur ?? champ.min)} onChange={(e) => changer(Number(e.target.value))} />
      ) : null}
      <input
        type="text"
        inputMode="decimal"
        value={texte}
        placeholder={champ.defaut !== undefined ? String(champ.defaut) : ''}
        onChange={(e) => {
          setTexte(e.target.value);
          const n = lireNombre(e.target.value, champ);
          if (n !== null) changer(n);
          else if (e.target.value.trim() === '' && champ.facultatif) changer(undefined);
        }}
      />
    </span>
  );
};

const UnChamp: React.FC<{ champ: Champ; valeur: unknown; present: boolean; changer: (v: unknown) => void }> = ({ champ, valeur, present, changer }) => {
  const { polices, medias } = useContext(ContexteEditeur);
  const titre = (
    <span className="libelle" title={champ.aide}>
      {champ.libelle}
    </span>
  );

  // Champs reconnus par leur nom : listes de polices et de fichiers.
  if (champ.cle === 'police') {
    return (
      <label className="champ">
        {titre}
        <select value={String(valeur ?? '')} onChange={(e) => changer(e.target.value)} style={{ fontFamily: `'${String(valeur)}'` }}>
          {polices.map((p) => (
            <option key={p.nom} value={p.nom} style={{ fontFamily: `'${p.nom}'` }}>
              {p.nom} · {p.categorie}
            </option>
          ))}
        </select>
      </label>
    );
  }
  if (champ.cle === 'fichier' || /^fichier\d$/.test(champ.cle)) {
    return (
      <label className="champ">
        {titre}
        <select value={String(valeur ?? '')} onChange={(e) => changer(e.target.value || undefined)}>
          <option value="">(aucun)</option>
          {(['images', 'videos', 'musiques'] as const).map((type) => (
            <optgroup key={type} label={{ images: 'Photos', videos: 'Vidéos', musiques: 'Musiques' }[type]}>
              {medias
                .filter((m) => m.type === type)
                .map((m) => (
                  <option key={m.chemin} value={m.chemin}>
                    {m.nom}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>
    );
  }

  switch (champ.genre) {
    case 'texte':
      return (
        <label className="champ">
          {titre}
          <input type="text" value={String(valeur ?? '')} onChange={(e) => changer(e.target.value)} />
        </label>
      );
    case 'texte-long':
      return (
        <label className="champ large">
          {titre}
          <textarea rows={3} value={String(valeur ?? '')} onChange={(e) => changer(e.target.value)} />
        </label>
      );
    case 'morceaux':
      return <ChampMorceaux titre={titre} valeur={valeur} changer={changer} />;
    case 'nombre':
      return (
        <label className="champ">
          {titre}
          <SaisieNombre champ={champ} valeur={valeur} changer={changer} />
        </label>
      );
    case 'case':
      return (
        <label className="champ case">
          <input type="checkbox" checked={Boolean(valeur)} onChange={(e) => changer(e.target.checked)} />
          {titre}
        </label>
      );
    case 'choix':
      return (
        <label className="champ">
          {titre}
          <select value={String(valeur ?? '')} onChange={(e) => changer(typeof champ.options?.[0] === 'number' ? Number(e.target.value) : e.target.value)}>
            {champ.options?.map((o) => (
              <option key={String(o)} value={String(o)}>
                {String(o)}
              </option>
            ))}
          </select>
        </label>
      );
    case 'couleur':
      return <ChampCouleur titre={titre} valeur={String(valeur ?? '#FFFFFF')} changer={changer} />;
    case 'liste-textes': {
      const liste = Array.isArray(valeur) ? (valeur as string[]) : [];
      return (
        <label className="champ large">
          {titre}
          <textarea rows={Math.max(2, liste.length)} value={liste.join('\n')} onChange={(e) => changer(e.target.value.split('\n'))} />
          <small>Une ligne par entrée.</small>
        </label>
      );
    }
    case 'liste-objets': {
      const liste = Array.isArray(valeur) ? (valeur as Record<string, unknown>[]) : [];
      return (
        <fieldset className="champ large">
          <legend>{champ.libelle}</legend>
          {liste.map((item, i) => (
            <div key={i} className="item-liste">
              <Champs champs={champ.champs ?? []} valeurs={item} changer={(cle, v) => changer(liste.map((x, j) => (j === i ? { ...x, [cle]: v } : x)))} />
              <button type="button" onClick={() => changer(liste.filter((_, j) => j !== i))}>Retirer</button>
            </div>
          ))}
          <button type="button" onClick={() => changer([...liste, { ...(liste.at(-1) ?? {}) }])}>Ajouter</button>
        </fieldset>
      );
    }
    case 'objet': {
      const objet = (valeur ?? {}) as Record<string, unknown>;
      return (
        <fieldset className="champ large">
          <legend>
            {champ.facultatif ? (
              <label className="case">
                <input type="checkbox" checked={present} onChange={(e) => changer(e.target.checked ? valeurParDefautObjet(champ) : undefined)} /> {champ.libelle}
              </label>
            ) : (
              champ.libelle
            )}
          </legend>
          {present || !champ.facultatif ? <Champs champs={champ.champs ?? []} valeurs={objet} changer={(cle, v) => changer({ ...objet, [cle]: v })} /> : null}
        </fieldset>
      );
    }
  }
};

/** Valeurs de départ quand on coche un objet facultatif (contour, ombre, bandeau…). */
const valeurParDefautObjet = (champ: Champ): Record<string, unknown> =>
  Object.fromEntries((champ.champs ?? []).map((c) => [c.cle, c.defaut ?? (c.genre === 'couleur' ? '#000000' : c.genre === 'nombre' ? (c.min ?? 4) : '')]));
