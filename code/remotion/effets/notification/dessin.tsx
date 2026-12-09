/** Dessin de l'effet « Notification de téléphone ». */
import React from 'react';
import { ralentir } from '../outils.ts';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps, dureeImages }) => {
    const entree = ralentir(image / (0.45 * fps));
    const sortie = ralentir((dureeImages - image) / (0.35 * fps));
    const p = Math.min(entree, sortie);
    return (
      <div style={{ width: reglages.largeur, transform: `translateY(${(1 - p) * -260}px)`, opacity: p, background: 'rgba(245,245,247,0.94)', borderRadius: 40, padding: '30px 36px', display: 'flex', gap: 28, alignItems: 'center', boxShadow: '0 20px 50px rgba(0,0,0,0.4)', fontFamily: "'Inter'" }}>
        <div style={{ width: 96, height: 96, borderRadius: 24, background: reglages.couleurIcone, flexShrink: 0 }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6B6B70', fontSize: 30 }}>
            <span>{reglages.application}</span>
            <span>maintenant</span>
          </div>
          <div style={{ color: '#111', fontWeight: 700, fontSize: 40, marginTop: 4 }}>{reglages.titre}</div>
          <div style={{ color: '#222', fontSize: 38, marginTop: 2 }}>{reglages.texte}</div>
        </div>
      </div>
    );
  },
});
