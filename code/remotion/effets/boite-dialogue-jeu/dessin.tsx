/** Dessin de l'effet « Boîte de dialogue de jeu ». */
import React from 'react';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps }) => {
    const lettres = [...reglages.texte];
    const visibles = Math.min(lettres.length, Math.floor((image / fps) * reglages.vitesse));
    const fini = visibles >= lettres.length;
    return (
      <div style={{ position: 'relative', width: reglages.largeur, background: '#10142AF2', border: '6px solid #F4EFE6', boxShadow: '0 0 0 6px #10142A, 0 16px 0 rgba(0,0,0,0.4)', padding: '56px 40px 40px', fontFamily: `'${reglages.police}'`, imageRendering: 'pixelated' }}>
        <div style={{ position: 'absolute', top: -34, left: 28, background: '#10142A', border: '6px solid #F4EFE6', padding: '12px 22px', color: reglages.couleurNom, fontSize: reglages.taille * 0.85 }}>{reglages.nom}</div>
        <div style={{ color: '#F4EFE6', fontSize: reglages.taille, lineHeight: 1.7, minHeight: reglages.taille * 3.4, whiteSpace: 'pre-wrap' }}>
          {lettres.slice(0, visibles).join('')}
          <span style={{ visibility: 'hidden' }}>{lettres.slice(visibles).join('')}</span>
        </div>
        {fini && Math.floor(image / (fps * 0.4)) % 2 === 0 ? (
          <div style={{ position: 'absolute', right: 30, bottom: 18, color: '#F4EFE6', fontSize: reglages.taille }}>▼</div>
        ) : null}
      </div>
    );
  },
});
