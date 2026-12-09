/** Dessin de l'effet « Sous-titres karaoké ». */
import React from 'react';
import { definirCalque } from '../dessin-types.ts';
import type { Reglages } from '../types.ts';
import type { fiche } from './fiche.ts';

export const dessin = definirCalque<Reglages<typeof fiche>>({
  genre: 'calque',
  Composant: ({ reglages, image, fps }) => {
    const mots = reglages.texte.split(/\s+/).filter(Boolean);
    const actif = Math.floor((image / fps) * reglages.motsParSeconde);
    return (
      <div style={{ maxWidth: reglages.largeurMax, textAlign: 'center', fontFamily: "'Montserrat'", fontWeight: 900, fontSize: reglages.taille, lineHeight: 1.25, WebkitTextStroke: `${reglages.taille / 12}px #000`, paintOrder: 'stroke fill' }}>
        {mots.map((mot, i) => (
          <span key={i} style={{ color: i <= actif ? reglages.couleurActive : reglages.couleur, display: 'inline-block', transform: i === actif ? 'scale(1.12)' : undefined, margin: `0 ${reglages.taille * 0.12}px` }}>
            {mot}
          </span>
        ))}
      </div>
    );
  },
});
