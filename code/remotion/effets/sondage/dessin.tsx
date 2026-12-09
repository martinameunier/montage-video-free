/** Dessin de l'effet « Sondage ». */
import React from 'react';
import { ralentir } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps }) => {
    const remplissage = ralentir((image - 0.4 * fps) / (1.2 * fps));
    const barre = (libelle: string, pourcentage: number, couleur: string) => (
      <div style={{ position: 'relative', height: 110, background: '#FFFFFF22', borderRadius: 24, overflow: 'hidden', marginTop: 22 }}>
        <div style={{ position: 'absolute', inset: 0, width: `${pourcentage * remplissage}%`, background: couleur, borderRadius: 24 }} />
        <div style={{ position: 'absolute', inset: '0 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: "'Montserrat'", fontWeight: 800, fontSize: 52, color: '#FFFFFF' }}>
          <span>{libelle}</span>
          <span>{Math.round(pourcentage * remplissage)} %</span>
        </div>
      </div>
    );
    return (
      <div style={{ width: reglages.largeur, background: '#0B0F1CE6', borderRadius: 32, padding: 40 }}>
        <div style={{ fontFamily: "'Montserrat'", fontWeight: 900, fontStyle: 'italic', fontSize: 62, color: '#F4EFE6', textAlign: 'center' }}>{reglages.question}</div>
        {barre(reglages.option1, reglages.pourcentage1, reglages.couleur1)}
        {barre(reglages.option2, reglages.pourcentage2, reglages.couleur2)}
      </div>
    );
  },
});
