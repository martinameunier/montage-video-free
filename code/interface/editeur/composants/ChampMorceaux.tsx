/**
 * Champ du texte d'un élément : un texte simple, ou une suite de morceaux de couleurs
 * différentes (pour colorer certains mots d'une phrase).
 */
import React from 'react';

export const ChampMorceaux: React.FC<{ titre: React.ReactNode; valeur: unknown; changer: (v: unknown) => void }> = ({ titre, valeur, changer }) => {
  if (!Array.isArray(valeur)) {
    return (
      <label className="champ large">
        {titre}
        <textarea rows={3} value={String(valeur ?? '')} onChange={(e) => changer(e.target.value)} />
        <button type="button" onClick={() => changer([{ texte: String(valeur ?? '') }])}>Colorer certains mots</button>
      </label>
    );
  }
  const morceaux = valeur as { texte: string; couleur?: string }[];
  const modifier = (i: number, m: { texte: string; couleur?: string }) => changer(morceaux.map((x, j) => (j === i ? m : x)));
  return (
    <fieldset className="champ large">
      <legend>{titre} (en morceaux)</legend>
      {morceaux.map((m, i) => (
        <div key={i} className="morceau">
          <input type="text" value={m.texte} onChange={(e) => modifier(i, { ...m, texte: e.target.value })} />
          <input type="color" value={m.couleur?.slice(0, 7) ?? '#ffffff'} onChange={(e) => modifier(i, { ...m, couleur: e.target.value.toUpperCase() })} title="Couleur de ce morceau" />
          {m.couleur ? <button type="button" onClick={() => modifier(i, { texte: m.texte })} title="Couleur du texte">×</button> : null}
          <button type="button" onClick={() => changer(morceaux.filter((_, j) => j !== i))}>Retirer</button>
        </div>
      ))}
      <button type="button" onClick={() => changer([...morceaux, { texte: ' ' }])}>Ajouter un morceau</button>
      <button type="button" onClick={() => changer(morceaux.map((m) => m.texte).join(''))}>Revenir à un texte simple</button>
    </fieldset>
  );
};
