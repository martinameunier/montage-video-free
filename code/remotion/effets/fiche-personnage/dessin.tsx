/** Dessin de l'effet « Fiche personnage ». */
import React from 'react';
import { douce } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps }) => {
    const ligne = (i: number) => douce((image - (0.3 + i * 0.18) * fps) / (0.3 * fps));
    return (
      <div style={{ width: reglages.largeur, background: reglages.fond, border: `3px solid ${reglages.couleurNom}`, borderRadius: 28, padding: '40px 48px', boxShadow: `0 0 40px ${reglages.couleurNom}55` }}>
        <div style={{ fontFamily: "'Montserrat'", fontWeight: 900, fontStyle: 'italic', fontSize: 96, color: reglages.couleurNom, lineHeight: 1 }}>{reglages.nom}</div>
        <div style={{ fontFamily: "'Lora'", fontStyle: 'italic', fontSize: 44, color: '#AEB7CC', marginTop: 8, marginBottom: 24 }}>{reglages.sousTitre}</div>
        {reglages.traits.map((t, i) => (
          <div key={i} style={{ opacity: ligne(i), transform: `translateX(${(1 - ligne(i)) * 40}px)`, fontFamily: "'Inter'", fontWeight: 600, fontSize: 46, color: '#F4EFE6', margin: '10px 0', display: 'flex', alignItems: 'center', gap: 18 }}>
            <span style={{ width: 16, height: 16, borderRadius: 4, background: reglages.couleurNom, display: 'inline-block', transform: 'rotate(45deg)' }} />
            {t}
          </div>
        ))}
      </div>
    );
  },
});
