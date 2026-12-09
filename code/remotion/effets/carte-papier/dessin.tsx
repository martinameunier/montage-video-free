/** Dessin de l'effet « Carte papier ». */
import React from 'react';
import { ralentir } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps }) => {
    const p = ralentir(Math.min(1, image / (0.6 * fps)));
    return (
      <div
        style={{
          width: reglages.largeur,
          padding: '48px 56px',
          background: reglages.couleurPapier,
          backgroundImage: 'repeating-linear-gradient(0deg, transparent 0, transparent 46px, rgba(120,90,50,0.15) 46px, rgba(120,90,50,0.15) 48px)',
          boxShadow: '0 30px 60px rgba(0,0,0,0.55), inset 0 0 80px rgba(150,110,50,0.25)',
          borderRadius: 6,
          transform: `translate(${(1 - p) * 700}px, ${(1 - p) * 120}px) rotate(${reglages.inclinaison + (1 - p) * 25}deg)`,
          color: reglages.couleurTexte,
        }}
      >
        <div style={{ fontFamily: `'${reglages.policeTitre}'`, fontSize: 44, color: reglages.couleurTitre, marginBottom: 24, letterSpacing: 2 }}>{reglages.titre}</div>
        <div style={{ fontFamily: `'${reglages.policeTexte}'`, fontSize: 38, lineHeight: 1.25, whiteSpace: 'pre-wrap' }}>{reglages.texte}</div>
      </div>
    );
  },
});
