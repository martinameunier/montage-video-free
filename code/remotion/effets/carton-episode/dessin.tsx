/** Dessin de l'effet « Carton d’épisode ». */
import React from 'react';
import { douce, ralentir } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps }) => {
    const lignes = ralentir(image / (0.6 * fps));
    const texte = douce((image - 0.3 * fps) / (0.5 * fps));
    return (
      <div style={{ textAlign: 'center', color: '#F4EFE6', width: 900 }}>
        <div style={{ height: 4, background: reglages.couleur, width: `${lignes * 100}%`, margin: '0 auto 28px' }} />
        <div style={{ opacity: texte, fontFamily: "'Cinzel'", fontWeight: 700, fontSize: 56, letterSpacing: 12, color: reglages.couleur }}>{reglages.surTitre}</div>
        <div style={{ opacity: texte, fontFamily: "'Cinzel Decorative'", fontWeight: 700, fontSize: 110, lineHeight: 1.1, margin: '12px 0' }}>{reglages.titre}</div>
        {reglages.date ? <div style={{ opacity: texte, fontFamily: "'Lora'", fontStyle: 'italic', fontSize: 50, color: '#AEB7CC' }}>{reglages.date}</div> : null}
        <div style={{ height: 4, background: reglages.couleur, width: `${lignes * 100}%`, margin: '28px auto 0' }} />
      </div>
    );
  },
});
