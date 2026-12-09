/** Champ de couleur : nuancier + saisie libre (pour la transparence, par exemple « #00000080 »). */
import React from 'react';

export const ChampCouleur: React.FC<{ titre: React.ReactNode; valeur: string; changer: (v: unknown) => void }> = ({ titre, valeur, changer }) => {
  const hex = /^#[0-9a-f]{6}/i.test(valeur) ? valeur.slice(0, 7) : '#ffffff';
  return (
    <label className="champ">
      {titre}
      <span className="couleur">
        <input type="color" value={hex} onChange={(e) => changer(e.target.value.toUpperCase() + valeur.slice(7))} />
        <input type="text" value={valeur} onChange={(e) => changer(e.target.value)} />
      </span>
    </label>
  );
};
